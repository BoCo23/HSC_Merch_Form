# Merch order form

A static order form for GitHub Pages. Customers pick a product and colour, enter a quantity for each size, and submit. Every order is saved to your Google Sheet (one row per product/colour/size), and the customer gets a confirmation email.

Files:

| File | What it is |
|---|---|
| `config.js` | **The file you edit**: shop name, products, colours, sizes, prices, deadline |
| `index.html`, `style.css`, `app.js` | The site itself (no need to change) |
| `Code.gs` | Goes into Google Apps Script, not onto GitHub (harmless if you upload it too) |

You can open `index.html` straight from your computer to preview it. Until you add your script URL it runs in **demo mode** and nothing is saved.

---

## Setup

### 1. Create the Google Sheet and script
1. Create a new Google Sheet (call it something like "Merch orders").
2. Go to **Extensions > Apps Script**.
3. Delete anything in the editor and paste in the contents of `Code.gs`.
4. At the top, set `SHOP_NAME`, `CURRENCY`, and optionally `NOTIFY_EMAIL` (to be emailed each new order) and `DEADLINE`.
5. Click **Save**, choose the `setup` function in the toolbar dropdown, and click **Run**. Approve the permissions (if Google says the app is unverified, click **Advanced > Go to project**; it's your own script). This creates the `Orders` and `Supplier totals` sheets.

### 2. Deploy it as a web app
1. Click **Deploy > New deployment**.
2. Click the cog next to "Select type" and choose **Web app**.
3. Set **Execute as: Me** and **Who has access: Anyone**.
4. Click **Deploy** and copy the **Web app URL** (it ends in `/exec`).

### 3. Connect the site
Open `config.js` and replace `PASTE_YOUR_WEB_APP_URL_HERE` with that URL.

### 4. Set up your products
Edit the `PRODUCTS` list in `config.js`. Each product has colours (with a swatch hex colour, and optional photo) and sizes. See the comments in the file. Photos are optional: put image files in an `images/` folder and reference them, e.g. `image: "images/hoodie.jpg"`, or per colour with `image` inside the colour.

### 5. Put it on GitHub Pages
1. Create a new GitHub repository.
2. Upload `index.html`, `style.css`, `app.js`, `config.js` (and your `images/` folder).
3. Go to **Settings > Pages**, set **Source** to "Deploy from a branch", choose `main` and `/ (root)`, and save.
4. After a minute or so your site is live at `https://<your-username>.github.io/<repo-name>/`.

### 6. Test it
Place a test order on the live site. You should see rows appear in the `Orders` sheet and get a confirmation email. Delete the test rows afterwards.

---

## Things worth knowing

- **Changing `Code.gs` later:** the live URL keeps running the old version until you redeploy. Use **Deploy > Manage deployments > pencil icon > Version: New version > Deploy**. The URL stays the same.
- **Supplier totals:** the `Supplier totals` sheet is a live summary of quantity per product/colour/size across all orders, ready for placing your supplier order.
- **Payments:** this form records orders only. Handle payment separately (bank transfer, payment link, cash on collection).
- **Prices come from the browser:** the script saves the prices the form sends, so someone technical could alter them. If money matters, check totals against your price list when you process payments (the sheet records the unit price and line total for each line).
- **Spam:** the form has a hidden honeypot field, input limits, and the script processes one order at a time. Keep your script URL and Sheet link private-ish; the URL is visible in the site's source, but it can only add orders.
- **Email limits:** a free Gmail account can send about 100 emails a day through Apps Script (more with Google Workspace). If you expect more orders than that, set `SEND_CONFIRMATION_EMAIL` to `false`.
- **Customers' baskets** are remembered in their browser if they accidentally refresh the page.
- **Deadline:** set `deadline` in `config.js` (hides ordering after that time) and `DEADLINE` in `Code.gs` (enforced on the server).
