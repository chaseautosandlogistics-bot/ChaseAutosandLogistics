/**
 * CHASE AUTOS AND LOGISTICS — database seed script.
 *
 * Run with:  node --env-file=.env.local scripts/seed.mjs
 *
 * This is a plain ESM script (no TypeScript toolchain). It talks to MongoDB
 * through the native driver exposed on `mongoose.connection.db`, so it does
 * not import the TypeScript models. Collection names below are the Mongoose
 * defaults for the corresponding model names (none of the models pass an
 * explicit `{ collection }` option):
 *
 *   User               -> users
 *   Admin              -> admins
 *   Car                -> cars
 *   ElectronicsProduct -> electronicsproducts
 *   Category           -> categories
 *   WebsiteSettings    -> websitesettings
 *   WebsiteContent     -> websitecontents
 *
 * The script is idempotent: every document is written with an upsert keyed on
 * a natural unique field (email / slug / key), and the WebsiteSettings
 * singleton is updated in place.
 */

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error(
    "[seed] MONGODB_URI is not defined. Add it to .env.local (see .env.example)."
  );
  process.exit(1);
}

// Matches lib/password.ts (SALT_ROUNDS = 12).
const SALT_ROUNDS = 12;

const img = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;

/**
 * Idempotent upsert into a raw collection.
 * `filter` must target a natural unique key so re-runs update, not duplicate.
 */
async function upsert(db, collection, filter, doc) {
  const ts = new Date();
  await db.collection(collection).updateOne(
    filter,
    { $set: { ...doc, updatedAt: ts }, $setOnInsert: { createdAt: ts } },
    { upsert: true }
  );
}

// ─────────────────────────────────────────────────────────────
// Accounts
// ─────────────────────────────────────────────────────────────

const SUPER_ADMIN = {
  fullName: "Charles Okonkwo",
  email: "chaseautosandlogistics@gmail.com",
  phone: "+234 801 234 5678",
  password: "Chase@2026",
  role: "super_admin", // permissions fall back to ROLE_PERMISSIONS (all)
  status: "active",
};

const STAFF_ADMIN = {
  fullName: "Amina Bello",
  email: "staff@chaseautosandlogistics.com",
  phone: "+234 802 345 6789",
  password: "Staff123!",
  role: "order_manager", // reduced permission set (orders/preorders/shipments/...)
  status: "active",
};

const DEMO_CUSTOMER = {
  fullName: "Demo Customer",
  email: "customer@example.com",
  phone: "+234 803 456 7890",
  password: "Customer123!",
  role: "customer",
  status: "active",
  emailVerified: true,
  addresses: [
    {
      label: "Home",
      street: "12 Adeola Odeku Street",
      city: "Victoria Island",
      state: "Lagos",
      country: "Nigeria",
      postalCode: "101241",
      isDefault: true,
    },
  ],
};

// ─────────────────────────────────────────────────────────────
// Categories (CARS + ELECTRONICS)
// ─────────────────────────────────────────────────────────────

const carCategories = [
  {
    name: "Smart Cars",
    slug: "smart-cars",
    type: "car",
    description: "Connected, tech-forward city vehicles.",
    image: img("photo-1552519507-da3b142c6e3d"),
  },
  {
    name: "Electric Cars",
    slug: "electric-cars",
    type: "car",
    description: "Zero-emission electric vehicles and plug-in hybrids.",
    image: img("photo-1560958089-b8a1929cea89"),
  },
  {
    name: "Luxury Cars",
    slug: "luxury-cars",
    type: "car",
    description: "Premium and executive vehicles.",
    image: img("photo-1503736334956-4c8f8e92946d"),
  },
  {
    name: "SUVs",
    slug: "suvs",
    type: "car",
    description: "Spacious sport utility vehicles for every terrain.",
    image: img("photo-1519641471654-76ce0107ad1b"),
  },
  {
    name: "Sedans",
    slug: "sedans",
    type: "car",
    description: "Comfortable and efficient four-door sedans.",
    image: img("photo-1549317661-bd32c8ce0db2"),
  },
  {
    name: "Sports Cars",
    slug: "sports-cars",
    type: "car",
    description: "High-performance sports and muscle cars.",
    image: img("photo-1503376780353-7e6692767b70"),
  },
  {
    name: "Imported Cars",
    slug: "imported-cars",
    type: "car",
    description: "Freshly imported foreign-used vehicles with verified history.",
    image: img("photo-1493238792000-8113da705763"),
  },
];

const electronicsCategories = [
  {
    name: "Laptops",
    slug: "laptops",
    type: "electronics",
    description: "Ultrabooks, creator laptops and workstations.",
    image: img("photo-1517336714731-489689fd1ca8"),
  },
  {
    name: "Smartphones",
    slug: "smartphones",
    type: "electronics",
    description: "Flagship and mid-range smartphones.",
    image: img("photo-1511707171634-5f897ff02aa9"),
  },
  {
    name: "Smartwatches",
    slug: "smartwatches",
    type: "electronics",
    description: "Fitness trackers and connected smartwatches.",
    image: img("photo-1546868871-7041f2a55e12"),
  },
  {
    name: "Gaming Consoles",
    slug: "gaming-consoles",
    type: "electronics",
    description: "Home consoles and handheld gaming.",
    image: img("photo-1606813907291-d86efa9b94db"),
  },
  {
    name: "Accessories",
    slug: "accessories",
    type: "electronics",
    description: "Chargers, audio and everyday electronics accessories.",
    image: img("photo-1583394838336-acd977736f90"),
  },
  {
    name: "Smart Home Devices",
    slug: "smart-home-devices",
    type: "electronics",
    description: "Smart speakers, hubs and home automation.",
    image: img("photo-1558002038-1055907df827"),
  },
  {
    name: "Other Electronics",
    slug: "other-electronics",
    type: "electronics",
    description: "Cameras, drones and other gadgets.",
    image: img("photo-1498049794561-7780e7231661"),
  },
];

// ─────────────────────────────────────────────────────────────
// Cars (6)
// ─────────────────────────────────────────────────────────────

const cars = [
  {
    name: "Tesla Model 3 Long Range",
    slug: "tesla-model-3-long-range",
    brand: "Tesla",
    modelName: "Model 3",
    year: 2023,
    category: "Electric Cars",
    price: 42000000,
    discountedPrice: 39900000,
    description:
      "Fully electric all-wheel-drive sedan with a 629 km range, sleek minimalist cabin and full self-driving hardware. Accident-free with a clean title.",
    condition: "Foreign Used",
    mileage: 12500,
    transmission: "Automatic",
    fuelType: "Electric",
    engineCapacity: "Dual Motor AWD",
    colour: "Pearl White",
    images: [
      img("photo-1560958089-b8a1929cea89"),
      img("photo-1617788138017-80ad40651399"),
    ],
    availability: "available",
    stockQuantity: 2,
    preorderEnabled: false,
    preorderDepositPercent: 30,
    specs: {
      Range: "629 km",
      "0-100 km/h": "4.4s",
      Seats: "5",
      Drivetrain: "All-Wheel Drive",
    },
    featured: true,
    published: true,
    rating: 4.8,
    reviewCount: 12,
    views: 340,
  },
  {
    name: "Toyota Camry XSE",
    slug: "toyota-camry-xse",
    brand: "Toyota",
    modelName: "Camry",
    year: 2024,
    category: "Sedans",
    price: 38500000,
    description:
      "Brand new Camry XSE with sport-tuned suspension, 12.3-inch touchscreen, wireless charging and Toyota Safety Sense 3.0.",
    condition: "Brand New",
    mileage: 0,
    transmission: "Automatic",
    fuelType: "Petrol",
    engineCapacity: "2.5L 4-Cylinder",
    colour: "Midnight Black Metallic",
    images: [
      img("photo-1621007947382-bb3c3994e3fb"),
      img("photo-1550355291-bbee04a92027"),
    ],
    availability: "available",
    stockQuantity: 3,
    preorderEnabled: false,
    preorderDepositPercent: 30,
    specs: {
      Transmission: "8-Speed Automatic",
      Seats: "5",
      "Fuel Economy": "13.2 km/L combined",
      Warranty: "3 Years",
    },
    featured: true,
    published: true,
    rating: 4.7,
    reviewCount: 9,
    views: 288,
  },
  {
    name: "Lexus RX 350 F Sport",
    slug: "lexus-rx-350-f-sport",
    brand: "Lexus",
    modelName: "RX 350 F Sport",
    year: 2023,
    category: "Imported Cars",
    price: 68000000,
    description:
      "Fresh import RX 350 F Sport with adaptive suspension, panoramic roof and premium Mark Levinson audio. Duty fully paid and registered.",
    condition: "Foreign Used",
    mileage: 18400,
    transmission: "Automatic",
    fuelType: "Petrol",
    engineCapacity: "2.4L Turbo",
    colour: "Eminent White Pearl",
    images: [
      img("photo-1580273916550-e323be2ae537"),
      img("photo-1568605117036-5fe5e7bab0b7"),
    ],
    availability: "available",
    stockQuantity: 1,
    preorderEnabled: true,
    preorderDepositPercent: 30,
    specs: {
      Transmission: "8-Speed Automatic",
      Seats: "5",
      Drivetrain: "All-Wheel Drive",
      Audio: "Mark Levinson 21-Speaker",
    },
    featured: true,
    published: true,
    rating: 4.9,
    reviewCount: 7,
    views: 412,
  },
  {
    name: "Mercedes-Benz GLE 450",
    slug: "mercedes-benz-gle-450",
    brand: "Mercedes-Benz",
    modelName: "GLE 450",
    year: 2024,
    category: "SUVs",
    price: 95000000,
    description:
      "Brand new GLE 450 4MATIC with EQ Boost, MBUX twin 12.3-inch displays, Burmester surround sound and air suspension.",
    condition: "Brand New",
    mileage: 0,
    transmission: "Automatic",
    fuelType: "Petrol",
    engineCapacity: "3.0L Inline-6 Turbo",
    colour: "Obsidian Black",
    images: [
      img("photo-1552519507-da3b142c6e3d"),
      img("photo-1616422285623-13ff0162193c"),
    ],
    availability: "available",
    stockQuantity: 1,
    preorderEnabled: true,
    preorderDepositPercent: 30,
    specs: {
      Transmission: "9G-TRONIC Automatic",
      Seats: "5",
      Drivetrain: "4MATIC AWD",
      Audio: "Burmester Surround",
    },
    featured: true,
    published: true,
    rating: 4.8,
    reviewCount: 5,
    views: 356,
  },
  {
    name: "BMW 5 Series 530i M Sport",
    slug: "bmw-5-series-530i-m-sport",
    brand: "BMW",
    modelName: "530i M Sport",
    year: 2023,
    category: "Luxury Cars",
    price: 52000000,
    discountedPrice: 49500000,
    description:
      "Immaculate 530i M Sport with adaptive LED headlights, Harman Kardon audio, live cockpit professional and M aerodynamic styling.",
    condition: "Foreign Used",
    mileage: 15200,
    transmission: "Automatic",
    fuelType: "Petrol",
    engineCapacity: "2.0L TwinPower Turbo",
    colour: "Alpine White",
    images: [
      img("photo-1555215695-3004980ad54e"),
      img("photo-1503376780353-7e6692767b70"),
    ],
    availability: "available",
    stockQuantity: 2,
    preorderEnabled: false,
    preorderDepositPercent: 30,
    specs: {
      Transmission: "8-Speed Steptronic",
      Seats: "5",
      Drivetrain: "Rear-Wheel Drive",
      Audio: "Harman Kardon",
    },
    featured: false,
    published: true,
    rating: 4.6,
    reviewCount: 8,
    views: 233,
  },
  {
    name: "Ford Mustang GT Premium",
    slug: "ford-mustang-gt-premium",
    brand: "Ford",
    modelName: "Mustang GT",
    year: 2023,
    category: "Sports Cars",
    price: 55000000,
    description:
      "5.0L V8 Mustang GT Premium with active exhaust, MagneRide damping, Recaro seats and a 12-inch digital cluster.",
    condition: "Foreign Used",
    mileage: 9800,
    transmission: "Automatic",
    fuelType: "Petrol",
    engineCapacity: "5.0L V8",
    colour: "Race Red",
    images: [
      img("photo-1494976388531-d1058494cdd8"),
      img("photo-1584345604476-8ec5e12e42dd"),
    ],
    availability: "preorder",
    stockQuantity: 0,
    preorderEnabled: true,
    preorderDepositPercent: 30,
    estimatedDelivery: "6 - 8 weeks",
    specs: {
      Transmission: "10-Speed Automatic",
      Seats: "4",
      "0-100 km/h": "4.5s",
      Exhaust: "Active Valve",
    },
    featured: false,
    published: true,
    rating: 4.7,
    reviewCount: 6,
    views: 301,
  },
];

// ─────────────────────────────────────────────────────────────
// Electronics (6)
// ─────────────────────────────────────────────────────────────

const electronics = [
  {
    name: 'Apple MacBook Pro 14" (M3 Pro)',
    slug: "apple-macbook-pro-14-m3-pro",
    brand: "Apple",
    category: "Laptops",
    price: 3850000,
    description:
      "14-inch MacBook Pro powered by the M3 Pro chip with 18GB unified memory and a 512GB SSD. Liquid Retina XDR display and up to 18 hours battery life.",
    images: [img("photo-1517336714731-489689fd1ca8")],
    specs: {
      Display: "14.2-inch Liquid Retina XDR",
      Chip: "Apple M3 Pro",
      Memory: "18GB",
      Storage: "512GB SSD",
    },
    warranty: "1 Year Apple Warranty",
    deliveryInfo: "Free delivery within Lagos, 2-4 days nationwide.",
    stockQuantity: 6,
    availability: "available",
    preorderEnabled: false,
    preorderDepositPercent: 30,
    featured: true,
    published: true,
    rating: 4.9,
    reviewCount: 24,
    views: 610,
  },
  {
    name: "Apple iPhone 15 Pro Max 256GB",
    slug: "apple-iphone-15-pro-max-256gb",
    brand: "Apple",
    category: "Smartphones",
    price: 2150000,
    description:
      "Titanium-built iPhone 15 Pro Max with the A17 Pro chip, 48MP triple camera system, USB-C and the Action button.",
    images: [img("photo-1592750475338-74b7b21085ab")],
    specs: {
      Display: "6.7-inch Super Retina XDR",
      Chip: "A17 Pro",
      Storage: "256GB",
      Camera: "48MP Triple",
    },
    warranty: "1 Year Warranty",
    deliveryInfo: "Ships within 24 hours.",
    stockQuantity: 8,
    availability: "available",
    preorderEnabled: false,
    preorderDepositPercent: 30,
    featured: true,
    published: true,
    rating: 4.8,
    reviewCount: 31,
    views: 720,
  },
  {
    name: "Samsung Galaxy S24 Ultra 512GB",
    slug: "samsung-galaxy-s24-ultra-512gb",
    brand: "Samsung",
    category: "Smartphones",
    price: 2050000,
    discountedPrice: 1890000,
    description:
      "Galaxy S24 Ultra with built-in S Pen, 200MP camera, Snapdragon 8 Gen 3 and Galaxy AI features.",
    images: [img("photo-1610945265064-0e34e5519bbf")],
    specs: {
      Display: "6.8-inch QHD+ Dynamic AMOLED 2X",
      Chip: "Snapdragon 8 Gen 3",
      Storage: "512GB",
      Camera: "200MP Quad",
    },
    warranty: "1 Year Warranty",
    deliveryInfo: "Ships within 24 hours.",
    stockQuantity: 5,
    availability: "available",
    preorderEnabled: false,
    preorderDepositPercent: 30,
    featured: false,
    published: true,
    rating: 4.7,
    reviewCount: 18,
    views: 480,
  },
  {
    name: "Apple Watch Series 9 GPS 45mm",
    slug: "apple-watch-series-9-gps-45mm",
    brand: "Apple",
    category: "Smartwatches",
    price: 680000,
    description:
      "Apple Watch Series 9 with the S9 SiP, double-tap gesture, always-on Retina display and advanced health and fitness tracking.",
    images: [img("photo-1546868871-7041f2a55e12")],
    specs: {
      Display: "Always-On Retina LTPO OLED",
      Chip: "S9 SiP",
      Size: "45mm",
      Connectivity: "GPS",
    },
    warranty: "1 Year Warranty",
    deliveryInfo: "Ships within 24 hours.",
    stockQuantity: 10,
    availability: "available",
    preorderEnabled: false,
    preorderDepositPercent: 30,
    featured: false,
    published: true,
    rating: 4.6,
    reviewCount: 14,
    views: 265,
  },
  {
    name: "Sony PlayStation 5 Slim (Disc)",
    slug: "sony-playstation-5-slim-disc",
    brand: "Sony",
    category: "Gaming Consoles",
    price: 950000,
    description:
      "PlayStation 5 Slim with a 1TB SSD, disc drive and DualSense wireless controller. 4K gaming at up to 120fps.",
    images: [img("photo-1606813907291-d86efa9b94db")],
    specs: {
      Storage: "1TB SSD",
      Drive: "Blu-ray Disc",
      Resolution: "Up to 4K @ 120Hz",
      Controller: "DualSense",
    },
    warranty: "1 Year Warranty",
    deliveryInfo: "Ships within 48 hours.",
    stockQuantity: 4,
    availability: "available",
    preorderEnabled: false,
    preorderDepositPercent: 30,
    featured: true,
    published: true,
    rating: 4.9,
    reviewCount: 22,
    views: 540,
  },
  {
    name: "Google Nest Hub (2nd Gen)",
    slug: "google-nest-hub-2nd-gen",
    brand: "Google",
    category: "Smart Home Devices",
    price: 185000,
    description:
      "7-inch smart display with the Google Assistant, sleep sensing and full control of your smart home devices.",
    images: [img("photo-1558089687-f282ffcbc126")],
    specs: {
      Display: "7-inch Touchscreen",
      Assistant: "Google Assistant",
      Sensors: "Soli Sleep Sensing",
      Connectivity: "Wi-Fi, Bluetooth",
    },
    warranty: "1 Year Warranty",
    deliveryInfo: "Ships within 48 hours.",
    stockQuantity: 12,
    availability: "available",
    preorderEnabled: false,
    preorderDepositPercent: 30,
    featured: false,
    published: true,
    rating: 4.4,
    reviewCount: 11,
    views: 198,
  },
];

// ─────────────────────────────────────────────────────────────
// Website settings (singleton) + brand theme content
// ─────────────────────────────────────────────────────────────

// NOTE: the WebsiteSettings model has no brand-colour fields, so only the
// fields the model actually defines are written here.
const websiteSettings = {
  siteName: "Chase Autos and Logistics",
  slogan: "Drive Smart. Live Better.",
  contactEmail: "support@chaseautosandlogistics.com",
  contactPhone: "+234 800 000 0000",
  address: "Victoria Island, Lagos, Nigeria",
  currency: "NGN",
  deliveryFee: 25000,
  preorderDepositPercent: 30,
  freeDeliveryThreshold: 0,
  socialLinks: {
    facebook: "https://facebook.com/chaseautosandlogistics",
    instagram: "https://instagram.com/chaseautosandlogistics",
    twitter: "https://twitter.com/chaseautosandlogistics",
    linkedin: "https://linkedin.com/company/chaseautosandlogistics",
    youtube: "https://youtube.com/@chaseautosandlogistics",
  },
  maintenanceMode: false,
};

// Brand colours are stored in the key/value WebsiteContent store (the model
// designed for arbitrary site content).
const themeContent = {
  key: "theme.colours",
  section: "theme",
  value: {
    navy: "#071B3A",
    deepNavy: "#06142D",
    red: "#ED101B",
    lightGrey: "#F4F6FA",
  },
};

// ─────────────────────────────────────────────────────────────
// Runner
// ─────────────────────────────────────────────────────────────

async function run() {
  console.log("[seed] Connecting to MongoDB…");
  await mongoose.connect(MONGODB_URI, { bufferCommands: false });
  const db = mongoose.connection.db;
  if (!db) throw new Error("MongoDB connection did not expose a database handle.");

  const summary = {};

  // Accounts ─────────────────────────────────────────────────
  const superAdminHash = await bcrypt.hash(SUPER_ADMIN.password, SALT_ROUNDS);
  await upsert(
    db,
    "admins",
    { email: SUPER_ADMIN.email },
    {
      fullName: SUPER_ADMIN.fullName,
      email: SUPER_ADMIN.email,
      phone: SUPER_ADMIN.phone,
      password: superAdminHash,
      role: SUPER_ADMIN.role,
      status: SUPER_ADMIN.status,
    }
  );

  const staffHash = await bcrypt.hash(STAFF_ADMIN.password, SALT_ROUNDS);
  await upsert(
    db,
    "admins",
    { email: STAFF_ADMIN.email },
    {
      fullName: STAFF_ADMIN.fullName,
      email: STAFF_ADMIN.email,
      phone: STAFF_ADMIN.phone,
      password: staffHash,
      role: STAFF_ADMIN.role,
      status: STAFF_ADMIN.status,
    }
  );

  const customerHash = await bcrypt.hash(DEMO_CUSTOMER.password, SALT_ROUNDS);
  await upsert(
    db,
    "users",
    { email: DEMO_CUSTOMER.email },
    {
      fullName: DEMO_CUSTOMER.fullName,
      email: DEMO_CUSTOMER.email,
      phone: DEMO_CUSTOMER.phone,
      password: customerHash,
      role: DEMO_CUSTOMER.role,
      status: DEMO_CUSTOMER.status,
      emailVerified: DEMO_CUSTOMER.emailVerified,
      addresses: DEMO_CUSTOMER.addresses,
    }
  );
  summary.accounts = 3; // 2 admins + 1 customer

  // Categories ───────────────────────────────────────────────
  let categoryCount = 0;
  for (const [index, category] of [
    ...carCategories,
    ...electronicsCategories,
  ].entries()) {
    await upsert(
      db,
      "categories",
      { slug: category.slug, type: category.type },
      {
        name: category.name,
        slug: category.slug,
        type: category.type,
        description: category.description,
        image: category.image,
        isActive: true,
        order: index,
      }
    );
    categoryCount += 1;
  }
  summary.categories = categoryCount;

  // Cars ─────────────────────────────────────────────────────
  for (const car of cars) {
    await upsert(db, "cars", { slug: car.slug }, car);
  }
  summary.cars = cars.length;

  // Electronics ──────────────────────────────────────────────
  for (const product of electronics) {
    await upsert(db, "electronicsproducts", { slug: product.slug }, product);
  }
  summary.electronics = electronics.length;

  // Website settings (singleton) ─────────────────────────────
  const settingsCol = db.collection("websitesettings");
  const existingSettings = await settingsCol.findOne({});
  if (existingSettings) {
    await settingsCol.updateOne(
      { _id: existingSettings._id },
      { $set: { ...websiteSettings, updatedAt: new Date() } }
    );
  } else {
    const ts = new Date();
    await settingsCol.insertOne({
      ...websiteSettings,
      createdAt: ts,
      updatedAt: ts,
    });
  }
  summary.websiteSettings = 1;

  // Brand theme colours ──────────────────────────────────────
  await upsert(db, "websitecontents", { key: themeContent.key }, themeContent);
  summary.websiteContent = 1;

  // Summary ──────────────────────────────────────────────────
  console.log("\n[seed] Done. Summary:");
  console.log(`        categories        : ${summary.categories}`);
  console.log(`        cars              : ${summary.cars}`);
  console.log(`        electronics       : ${summary.electronics}`);
  console.log(`        website settings  : ${summary.websiteSettings}`);
  console.log(`        website content   : ${summary.websiteContent}`);

  console.log("\n[seed] Seeded accounts (change these before production!):");
  console.log(`        Super admin  : ${SUPER_ADMIN.email} / ${SUPER_ADMIN.password}`);
  console.log(`        Staff admin  : ${STAFF_ADMIN.email} / ${STAFF_ADMIN.password}`);
  console.log(`        Customer     : ${DEMO_CUSTOMER.email} / ${DEMO_CUSTOMER.password}`);
}

run()
  .then(async () => {
    await mongoose.connection.close();
    process.exit(0);
  })
  .catch(async (error) => {
    console.error("[seed] Failed:", error);
    try {
      await mongoose.connection.close();
    } catch {
      // ignore close errors
    }
    process.exit(1);
  });
