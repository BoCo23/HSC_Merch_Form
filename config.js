// ============================================================
//  EDIT THIS FILE to set up your shop.
//  It is the only file you need to change for products, prices
//  and wording. (Step 3 of the README tells you where to paste
//  your Google Apps Script URL.)
// ============================================================

const CONFIG = {
  shopName: "Huddersfield Sailing Club Merch Order Form",
  intro: "Pick a colour, then enter how many of each size you want. Your order builds up on the right.",
  notice: "Payment details will be emailed to you on completion of your order. Please pay ASAP, your order will not be placed until payment is received.",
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
    id: "tshirt",
    name: "T-Shirt",
    price: 15,
    description: "100% cotton DTF printed T-Shirt.",
    sizes: ["XS", "S", "M", "L", "XL", "2XL"],
    image: "images/tshirt/Front 2, Black.jpg",
    colours: [
      { name: "White", hex: "#ffffff", image: "images/tshirt/Front 2, White.jpg"},
      { name: "Sport Grey", hex: "#cacaca", image: "images/tshirt/Front 2, Sport Grey.jpg" },
      { name: "Dark Heather", hex: "#454545", image: "images/tshirt/Front 2, Dark Heather.jpg" },
      { name: "Black", hex: "#000000", image: "images/tshirt/Front 2, Black.jpg" },
      { name: "Red", hex: "#c62a32", image: "images/tshirt/Front 2, Red.jpg" },
      { name: "Dark Chocolate", hex: "#31221d", image: "images/tshirt/Front 2, Dark Chocolate.jpg" },
      { name: "Sand", hex: "#dcd2be", image: "images/tshirt/Front 2, Sand.jpg" },
      { name: "Orange", hex: "#ea5f22", image: "images/tshirt/Front 2, Orange.jpg" },
      { name: "Gold", hex: "#ffb81c", image: "images/tshirt/Front 2, Gold.jpg" },
      { name: "Military Green", hex: "#62664c", image: "images/tshirt/Front 2, Military Green.jpg" },
      { name: "Light Blue", hex: "#d6e6f7", image: "images/tshirt/Front 2, Light Blue.jpg", sizes: ["S", "L", "XL", "2XL"] },
      { name: "Royal", hex: "#084f97", image: "images/tshirt/Front 2, Royal.jpg" },
      { name: "Navy", hex: "#1a2237", image: "images/tshirt/Front 2, Navy.jpg" },
      { name: "Purple", hex: "#3c214e", image: "images/tshirt/Front 2, Purple.jpg" },
      { name: "Light Pink", hex: "#fee0eb", image: "images/tshirt/Front 2, Light Pink.jpg" },
      { name: "Azalea", hex: "#ef8fbc", image: "images/tshirt/Front 2, Azalea.jpg" }
    ]
  },
  {
    id: "hoodie",
    name: "Hoodie",
    price: 28,
    description: "80% cotton 20% polyester DTF printed Hoodie.",
    sizes: ["XS","S", "M", "L", "XL", "2XL"],
    image: "images/hoodie/Front, Jet Black.jpg",
    colours: [
      { name: "Arctic White", hex: "#f9f9f9", image: "images/hoodie/Front, Arctic White.jpg"},
      { name: "Heather Grey", hex: "#c6c7c8", image: "images/zipHoodie/Front, Heather Grey.jpg" },
      { name: "Jet Black", hex: "#1d1e1b", image: "images/zipHoodie/Front, Jet Black.jpg" },
      { name: "Fire Red", hex: "#c1103b", image: "images/zipHoodie/Front, Fire Red.jpg" },
      { name: "Caramel Toffee", hex: "#7c573a", image: "images/zipHoodie/Front, Caramel Toffee.jpg" },
      { name: "Pumpkin Pie", hex: "#e28016", image: "images/zipHoodie/Front, Pumpkin Pie.jpg" },
      { name: "Sun Yellow", hex: "#ffd900", image: "images/zipHoodie/Front, Sun Yellow.jpg" },
      { name: "Combat Green", hex: "#383e32", image: "images/zipHoodie/Front, Combat Green.jpg" },
      { name: "Earthy Green", hex: "#647359", image: "images/zipHoodie/Front, Earthy Green.jpg", sizes: ["S", "M", "L", "XL", "2XL"]},
      { name: "Turquoise Surf", hex: "#00c4d8", image: "images/zipHoodie/Front, Turquoise Surf.jpg" },
      { name: "Deep Sea Blue", hex: "#005071", image: "images/zipHoodie/Front, Deep Sea Blue.jpg" },
      { name: "Cornflower Blue", hex: "#7499bc", image: "images/zipHoodie/Front, Cornflower Blue.jpg" },
      { name: "Oxford Navy", hex: "#182a47", image: "images/zipHoodie/Front, Oxford Navy.jpg" },
      { name: "Dusty Purple", hex: "#ad949e", image: "images/zipHoodie/Front, Dusty Purple.jpg", sizes: ["XS","S", "M", "L"]},
      { name: "Purple", hex: "#512d7e", image: "images/zipHoodie/Front, Purple.jpg" },
      { name: "Dusty Rose", hex: "#d3868a", image: "images/zipHoodie/Front, Dusty Rose.jpg" }
    ]
  },
  {
    id: "zipHoodie",
    name: "Zip Hoodie",
    price: 35,
    description: "80% cotton 20% polyester DTF printed Zip Hoodie.",
    sizes: ["S", "M", "L", "XL", "2XL"],
    image: "images/zipHoodie/Front, Jet Black.jpg",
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
      { name: "Royal Blue", hex: "#003592", image: "images/zipHoodie/Front, Royal Blue.jpg" }
    ]
  },
  {
    id: "hat",
    name: "Hat",
    price: 18,
    description: "60% cotton 40% acrylic Embroidered Hat.",
    sizes: ["One size"],
    image: "images/hat/darkNavy.jpg",
    colours: [
      { name: "White", hex: "#ffffff", image: "images/hat/white.jpg" },
      { name: "Dark Green", hex: "#334c3d", image: "images/hat/darkGreen.jpg" },
      { name: "Dark Navy", hex: "#2b2c3f", image: "images/hat/darkNavy.jpg" },
      { name: "Grey", hex: "#9a9a9a", image: "images/hat/grey.jpg" },
      { name: "Black", hex: "#1a1616", image: "images/hat/black.jpg" },
      { name: "Red", hex: "#c6142c", image: "images/hat/red.jpg" }
    ]
  },
  {
    id: "cap",
    name: "Cap",
    price: 20,
    description: "100% cotton 6-panel Denim cap, Adjustable strap.",
    sizes: ["One size"],
    image: "images/cap/black.jpg.jpg",
    colours: [
      { name: "Black", hex: "#1a1616", image: "images/cap/black.jpg" },
      { name: "Light Blue", hex: "#c9dddd", image: "images/cap/lightBlue.jpg" },
      { name: "Blue", hex: "#668097", image: "images/cap/blue.jpg" }
    ]
  },
  {
    id: "mug",
    name: "Mug",
    price: 8.50,
    description: "Printed Mug",
    sizes: ["330ml (11oz)", "440ml (15oz)"],
    sizeSurcharge: {"440ml (15oz)": 3.5},
    image: "images/mug/mug.jpg",
    colours: [
      { name: "White", hex: "#ffffff"}
    ]
  }
];
