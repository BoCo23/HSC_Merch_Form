/**
 * Merch order form backend.
 * Paste this into Extensions > Apps Script inside your Google Sheet (see README.md).
 * Each order is saved as one row per product/colour/size.
 */

// ---------- Settings ----------
const SHOP_NAME = 'Huddersfield Sailing Club Merch';
const CURRENCY = '£';
const SEND_CONFIRMATION_EMAIL = true;  // email the customer a copy of their order
const NOTIFY_EMAIL = 'hscmerch@gmail.com';               // optional: your email, to get a message for every new order
const DEADLINE = '';                   // optional, e.g. '2026-12-20T23:59:00+00:00'. Empty = no deadline
const PAYMENT_DETAILS = 'To pay, please transfer the total to:\nSort code: 00-00-00\nAccount number: 12345678\nAccount name: Your Club Name';

const SHEET_NAME = 'Orders';
const SUMMARY_SHEET_NAME = 'Supplier totals';
const MAX_LINES = 200;
const MAX_QTY = 99;

const HEADERS = [
  'Order ID', 'Timestamp', 'Name', 'Email', 'Phone', 'Notes',
  'Product', 'Colour', 'Size', 'Qty', 'Unit price', 'Line total', 'Order total', 'Address'
];

// ---------- Web app entry points ----------
function doGet() {
  return json_({ ok: true, status: 'Order endpoint is running' });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // Honeypot: real visitors never fill this hidden field in
    if (data.website) return json_({ ok: true, orderId: 'OK' });

    if (DEADLINE && new Date() > new Date(DEADLINE)) {
      throw new Error('Sorry, orders are now closed.');
    }

    const name = clean_(data.name, 100);
    const email = clean_(data.email, 150);
    const phone = clean_(data.phone, 40);
    const notes = clean_(data.notes, 1000);
    const address = clean_(data.address, 300);
    if (!name) throw new Error('Please enter your name.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Please enter a valid email address.');

    const items = Array.isArray(data.items) ? data.items : [];
    if (!items.length) throw new Error('Your order is empty.');
    if (items.length > MAX_LINES) throw new Error('Too many lines in one order.');

    const lines = items.map(function (it) {
      const qty = Math.floor(Number(it.qty));
      const unit = Number(it.unitPrice);
      if (!(qty >= 1 && qty <= MAX_QTY)) throw new Error('Invalid quantity.');
      if (!(unit >= 0 && unit < 10000)) throw new Error('Invalid price.');
      return {
        product: clean_(it.product, 100),
        colour: clean_(it.colour, 50),
        size: clean_(it.size, 30),
        qty: qty,
        unit: unit
      };
    });

    const orderTotal = lines.reduce(function (t, l) { return t + l.qty * l.unit; }, 0);
    const sheet = getOrdersSheet_();
    const orderId = nextOrderId_();
    const now = new Date();

    // Order total only on the first row of each order, so summing the column gives the right figure
    const rows = lines.map(function (l, i) {
      return [orderId, now, name, email, phone, notes, l.product, l.colour, l.size,
              l.qty, l.unit, l.qty * l.unit, i === 0 ? orderTotal : '', address];
    });
    sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, HEADERS.length).setValues(rows);
    SpreadsheetApp.flush();

    // An email problem should never lose the order
    try {
      sendEmails_(orderId, name, email, lines, orderTotal, notes, address);
    } catch (mailErr) {
      console.error('Email failed: ' + mailErr);
    }

    return json_({ ok: true, orderId: orderId });
  } catch (err) {
    return json_({ ok: false, error: (err && err.message) || String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) { /* not held */ }
  }
}

// Run this once from the Apps Script editor: it creates the sheets and asks for permissions.
function setup() {
  getOrdersSheet_();
}

// ---------- Helpers ----------
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function clean_(value, max) {
  return String(value == null ? '' : value).replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max);
}

function nextOrderId_() {
  const props = PropertiesService.getScriptProperties();
  const n = Number(props.getProperty('orderCounter') || 0) + 1;
  props.setProperty('orderCounter', String(n));
  return 'HSC-' + ('000' + n).slice(-4);
}

function getOrdersSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME, 0);
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
    sheet.setFrozenRows(1);
    // Text format for customer-typed columns, so nothing typed in the form can be run as a formula
    sheet.getRange('C:I').setNumberFormat('@');
    sheet.getRange('B:B').setNumberFormat('dd/mm/yyyy hh:mm');
    sheet.getRange('K:M').setNumberFormat('0.00');
    sheet.getRange('N:N').setNumberFormat('@');
    createSummarySheet_(ss);
  } else if (sheet.getRange(1, HEADERS.length).getValue() !== 'Address') {
    // Existing sheet from before the address box was added: add the new column heading
    sheet.getRange(1, HEADERS.length).setValue('Address').setFontWeight('bold');
    sheet.getRange('N:N').setNumberFormat('@');
  }
  return sheet;
}

// A live "how many of each thing do I need to order from the supplier" table
function createSummarySheet_(ss) {
  const s = ss.getSheetByName(SUMMARY_SHEET_NAME) || ss.insertSheet(SUMMARY_SHEET_NAME);
  s.clear();
  s.getRange('A1').setFormula(
    '=IFERROR(QUERY(' + SHEET_NAME + '!A:M, ' +
    '"select G, H, I, sum(J) where G is not null group by G, H, I order by G, H, I ' +
    'label G \'Product\', H \'Colour\', I \'Size\', sum(J) \'Total qty\'", 1), "No orders yet")'
  );
}

function sendEmails_(orderId, name, email, lines, total, notes, address) {
  const list = lines.map(function (l) {
    return '- ' + l.qty + ' x ' + l.product + ' (' + l.colour + ', ' + l.size + ')  ' + CURRENCY + (l.qty * l.unit).toFixed(2);
  }).join('\n');

  const body = 'Hi ' + name + ',\n\nThanks for your order. Here is a copy for your records.\n\n' +
    'Reference: ' + orderId + '\n\n' + list + '\n\nTotal: ' + CURRENCY + total.toFixed(2) + '\n' +
    (address ? '\nAddress: ' + address + '\n' : '') +
    (notes ? '\nYour notes: ' + notes + '\n' : '') +
    (PAYMENT_DETAILS ? '\n' + PAYMENT_DETAILS + '\nReference: ' + orderId + '\n' : '') +
    '\nPlease keep this email in case you need to get in touch about your order.';

  if (SEND_CONFIRMATION_EMAIL) {
    const opts = { to: email, subject: SHOP_NAME + ' - order ' + orderId, body: body, name: SHOP_NAME };
    if (NOTIFY_EMAIL) opts.replyTo = NOTIFY_EMAIL;
    MailApp.sendEmail(opts);
  }
  if (NOTIFY_EMAIL) {
    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      subject: 'New order ' + orderId + ' from ' + name,
      body: 'From: ' + name + ' <' + email + '>\n\n' + list + '\n\nTotal: ' + CURRENCY + total.toFixed(2) + (address ? '\n\nAddress: ' + address : '') + (notes ? '\n\nNotes: ' + notes : ''),
      replyTo: email
    });
  }
}
