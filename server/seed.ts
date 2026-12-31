import dotenv from "dotenv";
import path from "path";
import { MongoClient } from "mongodb";
import {
  DEFAULT_HOMEPAGE,
  DEFAULT_PRODUCTS,
  DEFAULT_CUSTOM_OPTIONS,
  DEFAULT_COUPONS,
  DEFAULT_INVENTORY,
  DEFAULT_FESTIVALS,
  DEFAULT_ADDONS,
} from "./data";
import { uploadImageToCloudinary } from "./cloudinary";

dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), "server", ".env") });

async function seedAndVerify() {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB_NAME || "NamasteCakes";

  if (!uri) {
    throw new Error("MONGODB_URI is missing.");
  }

  console.log(`Connecting to MongoDB (${dbName})...`);
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(dbName);
  console.log("Connected to MongoDB!");

  // Upload hardcoded product images to Cloudinary
  console.log("Uploading hardcoded product images to Cloudinary...");
  const products = await Promise.all(
    DEFAULT_PRODUCTS.map(async (p) => ({
      ...p,
      image: await uploadImageToCloudinary(p.image, "products"),
    }))
  );

  // Upload homepage hero & gallery images to Cloudinary
  console.log("Uploading hardcoded homepage images to Cloudinary...");
  const homepageContent = {
    ...DEFAULT_HOMEPAGE,
    heroImage: await uploadImageToCloudinary(DEFAULT_HOMEPAGE.heroImage, "homepage"),
    gallery: await Promise.all(
      DEFAULT_HOMEPAGE.gallery.map(async (g) => ({
        ...g,
        url: await uploadImageToCloudinary(g.url, "homepage"),
      }))
    ),
  };

  // Upload festival & addon images to Cloudinary
  const festivals = await Promise.all(
    DEFAULT_FESTIVALS.map(async (f) => ({
      ...f,
      image: await uploadImageToCloudinary(f.image, "festivals"),
    }))
  );

  const addons = await Promise.all(
    DEFAULT_ADDONS.map(async (a) => ({
      ...a,
      image: await uploadImageToCloudinary(a.image, "addons"),
    }))
  );

  const deliveryZones = [
    {
      id: "outlet_amsterdam",
      name: "Amsterdam",
      lat: 52.3676,
      lng: 4.9041,
      radiusKm: 15,
      outletName: "Amsterdam Central Bakery Outlet",
      address: "Prins Hendrikkade 25, 1012 TM Amsterdam",
      hours: "10:00 AM - 01:00 PM (All days)",
      phone: "+31 20 555 0199",
      visibleToCustomers: true,
    },
  ];

  const replaceCollection = async (name: string, items: any[]) => {
    const col = db.collection(name);
    await col.deleteMany({});
    if (items.length > 0) {
      await col.insertMany(items.map((item) => ({ ...item })));
    }
  };

  await Promise.all([
    replaceCollection("users", []),
    replaceCollection("products", products),
    replaceCollection("orders", []),
    replaceCollection("coupons", DEFAULT_COUPONS),
    replaceCollection("inventory", DEFAULT_INVENTORY),
    replaceCollection("restockRequests", []),
    replaceCollection("deliveryZones", deliveryZones),
    replaceCollection("festivals", festivals),
    replaceCollection("addons", addons),
    replaceCollection("inquiries", []),
    db.collection("storeConfig").updateOne({ _id: "sessions" as any }, { $set: { data: {} } }, { upsert: true }),
    db.collection("storeConfig").updateOne({ _id: "customOptions" as any }, { $set: { data: DEFAULT_CUSTOM_OPTIONS } }, { upsert: true }),
    db.collection("storeConfig").updateOne({ _id: "homepageContent" as any }, { $set: { data: homepageContent } }, { upsert: true }),
  ]);

  console.log("\n=== EXTRACTED DATA FROM MONGODB ===");
  const dbProducts = await db.collection("products").find().toArray();
  const dbUsers = await db.collection("users").find({}, { projection: { passwordHash: 0 } }).toArray();
  const dbOrders = await db.collection("orders").find().toArray();
  const dbCoupons = await db.collection("coupons").find().toArray();
  const dbInventory = await db.collection("inventory").find().toArray();
  const dbFestivals = await db.collection("festivals").find().toArray();
  const dbAddons = await db.collection("addons").find().toArray();
  const dbZones = await db.collection("deliveryZones").find().toArray();

  console.log(JSON.stringify({
    database: dbName,
    counts: {
      users: dbUsers.length,
      products: dbProducts.length,
      orders: dbOrders.length,
      coupons: dbCoupons.length,
      inventory: dbInventory.length,
      festivals: dbFestivals.length,
      addons: dbAddons.length,
      deliveryZones: dbZones.length,
    },
    products: dbProducts.map((p) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      price: p.price,
      image: p.image,
    })),
    users: dbUsers.map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role })),
    coupons: dbCoupons.map((c) => ({ code: c.code, discountPercent: c.discountPercent, active: c.active })),
    orders: dbOrders.map((o) => ({ id: o.id, customerName: o.customerName, totalPrice: o.totalPrice, status: o.status })),
  }, null, 2));

  await client.close();
}

seedAndVerify().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
