(function () {
  "use strict";

  const $ = (sel, root) => (root || document).querySelector(sel);
  const money = (n) => CONFIG.currency + (Math.round(n * 100) / 100).toFixed(2);
  const lineKey = (pid, colour, size) => [pid, colour, size].join("|");
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const STORAGE_KEY = "merch-basket-v1:" + CONFIG.shopName;
  const demoMode = !CONFIG.scriptUrl || CONFIG.scriptUrl.indexOf("PASTE_YOUR") !== -1;
  const maxQty = CONFIG.maxQtyPerLine || 50;

  const productById = {};
  PRODUCTS.forEach((p) => { productById[p.id] = p; });

  const selected = {}; // product id -> chosen colour name
  let closed = false;

  const sizesFor = (p, colour) => colour.sizes || p.sizes;
  const priceFor = (p, size) => p.price + ((p.sizeSurcharge || {})[size] || 0);

  function currentColour(p) {
    const found = p.colours.find((c) => c.name === selected[p.id]);
    const colour = found || p.colours[0];
    selected[p.id] = colour.name;
    return colour;
  }

  // ---------- Basket state ----------
  let basket = loadBasket();

  function loadBasket() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      const out = {};
      Object.keys(raw).forEach((k) => {
        const l = raw[k];
        const p = productById[l.pid];
        if (!p) return;
        const c = p.colours.find((x) => x.name === l.colour);
        if (!c || sizesFor(p, c).indexOf(l.size) === -1) return;
        const q = Math.min(maxQty, Math.max(0, parseInt(l.qty, 10) || 0));
        if (q > 0) out[lineKey(l.pid, l.colour, l.size)] = { pid: l.pid, colour: l.colour, size: l.size, qty: q };
      });
      return out;
    } catch (e) {
      return {};
    }
  }

  function saveBasket() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(basket)); } catch (e) { /* storage unavailable */ }
  }

  function qtyOf(pid, colour, size) {
    const l = basket[lineKey(pid, colour, size)];
    return l ? l.qty : 0;
  }

  function setQty(pid, colour, size, qty) {
    if (closed) return;
    const p = productById[pid];
    const c = p.colours.find((x) => x.name === colour);
    if (!c || sizesFor(p, c).indexOf(size) === -1) return;
    qty = Math.min(maxQty, Math.max(0, Math.floor(Number(qty)) || 0));
    const k = lineKey(pid, colour, size);
    if (qty > 0) basket[k] = { pid: pid, colour: colour, size: size, qty: qty };
    else delete basket[k];
    saveBasket();
    renderBasket();
    const card = findCard(pid);
    if (card) syncCard(card, p);
  }

  // Lines in a stable order: product, then colour, then size
  function getLines() {
    const lines = [];
    PRODUCTS.forEach((p) => p.colours.forEach((c) => p.sizes.forEach((s) => {
      const l = basket[lineKey(p.id, c.name, s)];
      if (l) lines.push({ p: p, colour: c.name, size: s, qty: l.qty, unit: priceFor(p, s), key: lineKey(p.id, c.name, s) });
    })));
    return lines;
  }

  // ---------- Product cards ----------
  function textOn(hex) {
    let h = String(hex || "#cccccc").replace("#", "");
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    const n = parseInt(h, 16);
    if (isNaN(n)) return "#111";
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? "#111" : "#fff";
  }

  function mediaHtml(p, colour) {
    const src = colour.image || p.image;
    if (src) return '<img src="' + esc(src) + '" alt="' + esc(p.name + " in " + colour.name) + '" loading="lazy">';
    return '<div class="placeholder" style="background:' + esc(colour.hex) + ";color:" + textOn(colour.hex) + '"><span>' + esc(p.name) + "</span></div>";
  }

  function swatchesHtml(p, colour) {
    return p.colours.map((c) => {
      let count = 0;
      p.sizes.forEach((s) => { count += qtyOf(p.id, c.name, s); });
      return '<button type="button" class="swatch' + (c.name === colour.name ? " active" : "") + '" data-act="colour" data-colour="' + esc(c.name) +
        '" style="--c:' + esc(c.hex) + '" title="' + esc(c.name) + '" aria-label="' + esc(c.name) + '" aria-pressed="' + (c.name === colour.name) + '">' +
        (count ? '<span class="badge">' + count + "</span>" : "") + "</button>";
    }).join("");
  }

  function sizesHtml(p, colour) {
    const avail = sizesFor(p, colour);
    return p.sizes.map((s) => {
      const ok = avail.indexOf(s) !== -1;
      const extra = (p.sizeSurcharge || {})[s];
      const dis = ok ? "" : " disabled";
      return '<div class="size' + (ok ? "" : " off") + '">' +
        "<label>" + esc(s) + (extra ? "<small>+" + money(extra) + "</small>" : "") + "</label>" +
        '<div class="stepper">' +
        '<button type="button" data-act="dec" data-size="' + esc(s) + '" aria-label="Fewer ' + esc(s) + '"' + dis + ">−</button>" +
        '<input type="number" inputmode="numeric" min="0" max="' + maxQty + '" value="' + qtyOf(p.id, colour.name, s) + '" data-size="' + esc(s) + '" aria-label="Quantity, size ' + esc(s) + '"' + dis + ">" +
        '<button type="button" data-act="inc" data-size="' + esc(s) + '" aria-label="More ' + esc(s) + '"' + dis + ">+</button>" +
        "</div>" + (ok ? "" : '<span class="na">Not available</span>') + "</div>";
    }).join("");
  }

  function priceLabel(p) {
    return money(p.price);
  }

  function cardHtml(p) {
    const colour = currentColour(p);
    return '<article class="card" data-pid="' + esc(p.id) + '">' +
      '<div class="media">' + mediaHtml(p, colour) + "</div>" +
      '<div class="card-body">' +
      '<div class="card-head"><h3>' + esc(p.name) + '</h3><span class="price">' + priceLabel(p) + "</span></div>" +
      (p.description ? '<p class="desc">' + esc(p.description) + "</p>" : "") +
      '<div class="swatches" role="group" aria-label="Colour">' + swatchesHtml(p, colour) + "</div>" +
      '<div class="colour-label">Colour: <strong>' + esc(colour.name) + "</strong></div>" +
      '<div class="sizes">' + sizesHtml(p, colour) + "</div>" +
      (p.sizeGuide ? '<a class="guide" href="' + esc(p.sizeGuide) + '" target="_blank" rel="noopener">Size guide</a>' : "") +
      "</div></article>";
  }

  function renderProducts() {
    $("#products").innerHTML = PRODUCTS.map(cardHtml).join("");
  }

  function findCard(pid) {
    return Array.prototype.slice.call(document.querySelectorAll(".card")).filter((c) => c.dataset.pid === pid)[0];
  }

  // Update swatch badges and quantity boxes without rebuilding the card (keeps keyboard focus)
  function syncCard(card, p) {
    const colour = currentColour(p);
    $(".swatches", card).innerHTML = swatchesHtml(p, colour);
    card.querySelectorAll("input[data-size]").forEach((inp) => {
      inp.value = qtyOf(p.id, colour.name, inp.dataset.size);
    });
  }

  $("#products").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn || btn.disabled) return;
    const card = btn.closest(".card");
    const p = productById[card.dataset.pid];
    const act = btn.dataset.act;
    if (act === "colour") {
      selected[p.id] = btn.dataset.colour;
      card.outerHTML = cardHtml(p);
      return;
    }
    const colour = currentColour(p).name;
    const size = btn.dataset.size;
    setQty(p.id, colour, size, qtyOf(p.id, colour, size) + (act === "inc" ? 1 : -1));
  });

  $("#products").addEventListener("change", (e) => {
    const inp = e.target.closest("input[data-size]");
    if (!inp) return;
    const p = productById[inp.closest(".card").dataset.pid];
    setQty(p.id, currentColour(p).name, inp.dataset.size, parseInt(inp.value, 10) || 0);
  });

  // ---------- Basket panel ----------
  function renderBasket() {
    const lines = getLines();
    let count = 0, total = 0;
    lines.forEach((l) => { count += l.qty; total += l.qty * l.unit; });

    $("#lines").innerHTML = lines.map((l) =>
      '<li class="line">' +
      '<div class="line-main"><strong>' + esc(l.p.name) + "</strong><span>" + esc(l.colour) + " · " + esc(l.size) + "</span></div>" +
      '<div class="stepper small">' +
      '<button type="button" data-act="dec" data-key="' + esc(l.key) + '" aria-label="Fewer">−</button>' +
      '<span class="qty">' + l.qty + "</span>" +
      '<button type="button" data-act="inc" data-key="' + esc(l.key) + '" aria-label="More">+</button></div>' +
      '<div class="line-total">' + money(l.qty * l.unit) + "</div>" +
      '<button type="button" class="remove" data-act="remove" data-key="' + esc(l.key) + '" aria-label="Remove">×</button>' +
      "</li>").join("");

    $("#empty").hidden = lines.length > 0;
    $("#count").textContent = count;
    $("#total").textContent = money(total);
    $("#submit").disabled = !lines.length || closed;
    $("#bar-text").textContent = count ? count + " item" + (count === 1 ? "" : "s") + " · " + money(total) : "No items yet";
  }

  $("#lines").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const l = basket[btn.dataset.key];
    if (!l) return;
    const delta = btn.dataset.act === "inc" ? 1 : btn.dataset.act === "dec" ? -1 : -l.qty;
    setQty(l.pid, l.colour, l.size, l.qty + delta);
  });

  // ---------- Submit ----------
  const form = $("#order-form");

  function showMsg(text) {
    const m = $("#msg");
    m.textContent = text;
    m.hidden = false;
  }

  function clearMsg() { $("#msg").hidden = true; }

  function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearMsg();
    if (closed) return showMsg("Sorry, orders are closed.");

    const lines = getLines();
    if (!lines.length) return showMsg("Your order is empty.");

    const fd = new FormData(form);
    const name = String(fd.get("name") || "").trim();
    const email = String(fd.get("email") || "").trim();
    if (!name) return showMsg("Please enter your name.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return showMsg("Please enter a valid email address.");

    const address = String(fd.get("address") || "").trim();
    if (CONFIG.address === "required" && !address) return showMsg("Please enter your address.");

    const total = lines.reduce((t, l) => t + l.qty * l.unit, 0);
    const payload = {
      address: CONFIG.address === "off" ? "" : address,
      name: name,
      email: email,
      phone: String(fd.get("phone") || "").trim(),
      notes: String(fd.get("notes") || "").trim(),
      website: String(fd.get("website") || ""),
      total: total,
      items: lines.map((l) => ({ product: l.p.name, colour: l.colour, size: l.size, qty: l.qty, unitPrice: l.unit }))
    };

    const btn = $("#submit");
    btn.disabled = true;
    btn.textContent = "Sending…";
    try {
      let result;
      if (demoMode) {
        await sleep(600);
        console.log("Demo mode, order not saved:", payload);
        result = { ok: true, orderId: "DEMO-0000" };
      } else {
        // text/plain keeps this a "simple" request, so no CORS preflight is needed with Apps Script
        const res = await fetch(CONFIG.scriptUrl, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload)
        });
        result = await res.json();
      }
      if (!result.ok) {
        const err = new Error(result.error || "Something went wrong.");
        err.fromServer = true;
        throw err;
      }
      showSuccess(result.orderId);
    } catch (err) {
      showMsg(err.fromServer
        ? err.message
        : "We couldn't confirm that your order was received. Please check your email for a confirmation before trying again, so you don't order twice.");
    } finally {
      btn.textContent = "Place order";
      renderBasket();
    }
  });

  function showSuccess(orderId) {
    $("#order-form-wrap").hidden = true;
    $("#success-id").textContent = orderId;
    $("#success-note").textContent = CONFIG.successMessage || "";
    $("#success").hidden = false;
    basket = {};
    saveBasket();
    renderProducts();
    renderBasket();
    if ($("#success").scrollIntoView) $("#success").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  $("#again").addEventListener("click", () => {
    $("#success").hidden = true;
    $("#order-form-wrap").hidden = false;
    form.elements.notes.value = "";
  });

  // ---------- Deadline & page setup ----------
  function setupDeadline() {
    const el = $("#deadline");
    if (!CONFIG.deadline) return;
    const d = new Date(CONFIG.deadline);
    if (isNaN(d.getTime())) return;
    const when = d.toLocaleString("en-GB", { dateStyle: "full", timeStyle: "short" });
    el.hidden = false;
    if (Date.now() > d.getTime()) {
      closed = true;
      document.body.classList.add("closed");
      el.textContent = "Orders closed on " + when + ".";
    } else {
      el.textContent = "Orders close " + when + ".";
    }
  }

  document.title = CONFIG.shopName;
  $("#shop-name").textContent = CONFIG.shopName;
  $("#intro").textContent = CONFIG.intro || "";
  if (CONFIG.notice) {
    $("#notice").textContent = CONFIG.notice;
    $("#notice").hidden = false;
  }
  $("#demo").hidden = !demoMode;
  if (CONFIG.address !== "off") {
    $("#address-wrap").hidden = false;
    $("#address-label").innerHTML = esc(CONFIG.addressLabel || "Address") +
      (CONFIG.address === "required" ? "" : ' <span class="opt">(optional)</span>');
  }
  setupDeadline();
  renderProducts();
  renderBasket();
})();
