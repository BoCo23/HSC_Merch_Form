// ============================================================
//  EDIT THIS FILE to set up your shop.
//  It is the only file you need to change for products, prices
//  and wording. (Step 3 of the README tells you where to paste
//  your Google Apps Script URL.)
// ============================================================

const CONFIG = {
  shopName: "Club Merch Order 2026",
  intro: "Pick a colour, then enter how many of each size you want. Your order builds up on the right.",
  notice: "Payment and collection details will be emailed after you order.",
  currency: "£",

  // Paste your Google Apps Script Web App URL here (README step 3).
  // While this still says PASTE_YOUR..., the site runs in demo mode and nothing is saved.
  scriptUrl: "https://script.google.com/macros/s/AKfycbwDHGyPGDH8ZVkmOdyH48XjhDbYfeCLEycJ9qsq98_yLFBwcVHEZqu_Ir3v2j3z5XiU/exec",

  // Optional closing time, in the visitor's local time. Use null for no deadline.
  // Example: "2026-12-20T23:59:00"
  deadline: null,

  // Largest quantity allowed for one product/colour/size line.
  maxQtyPerLine: 50,

  // Shown on the confirmation screen after an order is placed.
  successMessage: "A confirmation email is on its way to you."
};

// ------------------------------------------------------------
//  PRODUCTS
//
//  id            unique, no spaces (e.g. "hoodie")
//  name          shown to customers
//  price         base price per item
//  sizes         list of sizes, in the order you want them shown
//  sizeSurcharge optional extra cost for particular sizes, e.g. { "2XL": 2 }
//  image         optional photo for the product, e.g. "images/hoodie.jpg"
//  sizeGuide     optional link to a size guide page or image
//  colours       list of { name, hex, image?, sizes? }
//                - hex is the swatch colour
//                - image is an optional photo for that colour
//                - sizes optionally limits that colour to some sizes
//                  (the others show as "Not available")
//
//  Tip: 350 variations is no problem, because customers only ever
//  see one product and one colour at a time.
// ------------------------------------------------------------

const PRODUCTS = [
  {
    id: "hoodie",
    name: "Hoodie",
    price: 28,
    description: "Heavyweight cotton blend, printed logo on the chest.",
    sizes: ["S", "M", "L", "XL", "2XL"],
    sizeSurcharge: {},
    colours: [
      { name: "Black", hex: "#1a1a1a" },
      { name: "Navy", hex: "#1f2f54" },
      { name: "Grey", hex: "#9aa0a6" },
      { name: "Forest", hex: "#2f5d3a" },
      { name: "Burgundy", hex: "#7a1f2b" },
      { name: "Pink", hex: "#f4a6c0", sizes: ["S", "M", "L"] }
    ]
  },
  {
    id: "zipHoodie",
    name: "Zip Hoodie",
    price: 46,
    description: "Full zip with front pockets.",
    sizes: ["S", "M", "L", "XL", "2XL"],
    colours: [
      { name: "Arctic White", hex: "#f9f9f9", image: "images/zipHoodie/Front, Arctic White.jpg"},
      { name: "Steel Grey", hex: "#6d6f6f", image: "images/zipHoodie/Front, Steel Grey.jpg" },
      { name: "Heather Grey", hex: "#c6c7c8", image: "images/zipHoodie/Front, Heather Grey.jpg" },
      { name: "Jet Black", hex: "#1d1e1b", image: "images/zipHoodie/Front, Jet Black.jpg" },
      { name: "Fire Red", hex: "#c1103b", image: "images/zipHoodie/Front, Fire Red.jpg" },
      { name: "Sun Yellow", hex: "#ffd900", image: "images/zipHoodie/Front, Sun Yellow.jpg" },
      { name: "Kelly Green", hex: "#009a48", image: "images/zipHoodie/Front, Kelly Green.jpg" },
      { name: "Bottle Green", hex: "#1a453a", image: "images/zipHoodie/Front, Bottle Green.jpg" },
      { name: "Oxford Navy", hex: "#182a47", image: "images/zipHoodie/Front, Oxford Navy.jpg" },
      { name: "Royal Blue", hex: "#003592", image: "images/zipHoodie/Front, Royal Blue.jpg" },
    ]
  },
  {
    id: "tshirt",
    name: "T-Shirt",
    price: 14,
    description: "Soft 100% cotton tee.",
    sizes: ["XS", "S", "M", "L", "XL", "2XL", "3XL"],
    sizeSurcharge: { "2XL": 1, "3XL": 1 },
    image: "images/Front 2, White.jpg",
    colours: [
      { name: "White", hex: "#ffffff", image: "images/Front 2, White.png"},
      { name: "Sport Grey", hex: "#cacaca" },
      { name: "Dark Heather", hex: "#454545" },
      { name: "Black", hex: "#000000" },
      { name: "Red", hex: "#c62a32" },
      { name: "Dark Chocolate", hex: "#31221d" },
      { name: "Sand", hex: "#dcd2be" },
      { name: "Orange", hex: "#ea5f22" },
      { name: "Gold", hex: "#ffb81c" },
      { name: "Military Green", hex: "#62664c" },
      { name: "Light Blue", hex: "#d6e6f7", sizes: ["S", "L", "XL", "2XL"] },
      { name: "Royal", hex: "#084f97" },
      { name: "Navy", hex: "#1a2237" },
      { name: "Purple", hex: "#3c214e" },
      { name: "Light Pink", hex: "#fee0eb" },
      { name: "Azalea", hex: "#ef8fbc" }
    ]
  },
  {
    id: "cap",
    name: "Cap",
    price: 10,
    description: "Adjustable strap, one size fits most.",
    sizes: ["One size"],
    colours: [
      { name: "Black", hex: "#1a1a1a" },
      { name: "Navy", hex: "#1f2f54" },
      { name: "White", hex: "#ffffff" },
      { name: "Red", hex: "#c0262d" }
    ]
  },
  {
    id: "mug",
    name: "Mug",
    price: 8,
    description: "Printed Mug",
    sizes: ["330ml (11oz)", "440ml (15oz)"],
    sizeSurcharge: {"440ml (15oz)": 4},
    colours: [
      { name: "White", hex: "#ffffff"}
    ]
  }
];
