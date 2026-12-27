import fs from "fs";
import path from "path";
import { MongoClient, Db } from "mongodb";
import {
  User,
  Product,
  CustomCakeOptions,
  Order,
  HomepageContent,
  Coupon,
  InventoryItem,
  RestockRequest,
  DeliveryZone,
  FestivalEvent,
  AddonGiftItem,
  EmailDelivery,
  Inquiry,
  PasswordResetChallenge,
} from "./types";

export interface DatabaseSchema {
  users: (User & { passwordHash: string })[];
  sessions: Record<string, string>;
  products: Product[];
  customOptions: CustomCakeOptions;
  orders: Order[];
  homepageContent: HomepageContent;
  coupons: Coupon[];
  inventory: InventoryItem[];
  restockRequests: RestockRequest[];
  deliveryZones: DeliveryZone[];
  festivals: FestivalEvent[];
  addons: AddonGiftItem[];
  emailDeliveries: EmailDelivery[];
  passwordResetChallenges: PasswordResetChallenge[];
  inquiries?: Inquiry[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

let mongoClient: MongoClient | null = null;
let mongoDb: Db | null = null;
let cache: DatabaseSchema | null = null;
let writeQueue: Promise<void> = Promise.resolve();

function stripMongoId<T extends Record<string, any>>(doc: T): T {
  const { _id, ...rest } = doc;
  return rest as T;
}

async function loadFromMongo(db: Db): Promise<DatabaseSchema | null> {
  const users = (await db.collection("users").find().toArray()).map(stripMongoId) as any[];
  if (users.length === 0) {
    return null;
  }

  const [
    products,
    orders,
    coupons,
    inventory,
    restockRequests,
    deliveryZones,
    festivals,
    addons,
    emailDeliveries,
    passwordResetChallenges,
    inquiries,
    sessionsDoc,
    customOptionsDoc,
    homepageDoc,
  ] = await Promise.all([
    db.collection("products").find().toArray(),
    db.collection("orders").find().toArray(),
    db.collection("coupons").find().toArray(),
    db.collection("inventory").find().toArray(),
    db.collection("restockRequests").find().toArray(),
    db.collection("deliveryZones").find().toArray(),
    db.collection("festivals").find().toArray(),
    db.collection("addons").find().toArray(),
    db.collection("emailDeliveries").find().toArray(),
    db.collection("passwordResetChallenges").find().toArray(),
    db.collection("inquiries").find().toArray(),
    db.collection("storeConfig").findOne({ _id: "sessions" as any }),
    db.collection("storeConfig").findOne({ _id: "customOptions" as any }),
    db.collection("storeConfig").findOne({ _id: "homepageContent" as any }),
  ]);

  return {
    users,
    sessions: (sessionsDoc as any)?.data || {},
    products: products.map(stripMongoId) as any[],
    customOptions: (customOptionsDoc as any)?.data,
    orders: orders.map(stripMongoId) as any[],
    homepageContent: (homepageDoc as any)?.data,
    coupons: coupons.map(stripMongoId) as any[],
    inventory: inventory.map(stripMongoId) as any[],
    restockRequests: restockRequests.map(stripMongoId) as any[],
    deliveryZones: deliveryZones.map(stripMongoId) as any[],
    festivals: festivals.map(stripMongoId) as any[],
    addons: addons.map(stripMongoId) as any[],
    emailDeliveries: emailDeliveries.map(stripMongoId) as unknown as EmailDelivery[],
    passwordResetChallenges: passwordResetChallenges.map(stripMongoId) as unknown as PasswordResetChallenge[],
    inquiries: inquiries.map(stripMongoId) as any[],
  };
}

async function replaceCollection(db: Db, name: string, items: any[]) {
  const col = db.collection(name);
  if (items.length === 0) {
    await col.deleteMany({});
    return;
  }

  // Use upsert + targeted delete for collections with stable `id` or `name` keys
  // so the collection is never left empty mid-write.
  const keyField = items.every((it) => typeof it?.id === "string" && it.id.length > 0)
    ? "id"
    : items.every((it) => typeof it?.name === "string" && it.name.length > 0)
    ? "name"
    : null;

  if (!keyField) {
    await col.deleteMany({});
    await col.insertMany(items.map((item) => ({ ...item })));
    return;
  }

  const keys = items.map((it) => it[keyField]);
  const ops = items.map((item) => ({
    replaceOne: {
      filter: { [keyField]: item[keyField] },
      replacement: { ...item },
      upsert: true,
    },
  }));
  await col.bulkWrite(ops, { ordered: false });
  await col.deleteMany({ [keyField]: { $nin: keys } });
}

async function persistToMongo(db: Db, data: DatabaseSchema): Promise<void> {
  await Promise.all([
    replaceCollection(db, "users", data.users || []),
    replaceCollection(db, "products", data.products || []),
    replaceCollection(db, "orders", data.orders || []),
    replaceCollection(db, "coupons", data.coupons || []),
    replaceCollection(db, "inventory", data.inventory || []),
    replaceCollection(db, "restockRequests", data.restockRequests || []),
    replaceCollection(db, "deliveryZones", data.deliveryZones || []),
    replaceCollection(db, "festivals", data.festivals || []),
    replaceCollection(db, "addons", data.addons || []),
    replaceCollection(db, "emailDeliveries", data.emailDeliveries || []),
    replaceCollection(db, "passwordResetChallenges", data.passwordResetChallenges || []),
    replaceCollection(db, "inquiries", data.inquiries || []),
    db.collection("storeConfig").updateOne(
      { _id: "sessions" as any },
      { $set: { data: data.sessions || {} } },
      { upsert: true }
    ),
    db.collection("storeConfig").updateOne(
      { _id: "customOptions" as any },
      { $set: { data: data.customOptions } },
      { upsert: true }
    ),
    db.collection("storeConfig").updateOne(
      { _id: "homepageContent" as any },
      { $set: { data: data.homepageContent } },
      { upsert: true }
    ),
  ]);
}

function readJsonFallback(getInitialDatabase: () => DatabaseSchema): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = getInitialDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
    return parsed;
  } catch {
    const initial = getInitialDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
}

export async function initDatabase(getInitialDatabase: () => DatabaseSchema): Promise<void> {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB_NAME || "namastecake";

  if (!uri) {
    console.warn("[MongoDB] MONGODB_URI not set — falling back to local data/db.json.");
    cache = readJsonFallback(getInitialDatabase);
    cache.emailDeliveries ||= [];
    cache.passwordResetChallenges ||= [];
    return;
  }

  try {
    mongoClient = new MongoClient(uri);
    await mongoClient.connect();
    mongoDb = mongoClient.db(dbName);
    console.log(`[MongoDB] Connected to database "${dbName}".`);

    const existing = await loadFromMongo(mongoDb);
    if (existing) {
      existing.emailDeliveries ||= [];
      existing.passwordResetChallenges ||= [];
      cache = existing;
      console.log(`[MongoDB] Loaded ${existing.products.length} products, ${existing.orders.length} orders.`);
    } else {
      const seed = fs.existsSync(DB_FILE)
        ? readJsonFallback(getInitialDatabase)
        : getInitialDatabase();
      await persistToMongo(mongoDb, seed);
      seed.emailDeliveries ||= [];
      seed.passwordResetChallenges ||= [];
      cache = seed;
      console.log("[MongoDB] Seeded initial database collections.");
    }
  } catch (err) {
    console.error("[MongoDB] Connection failed, falling back to local data/db.json:", err);
    mongoDb = null;
    cache = readJsonFallback(getInitialDatabase);
    cache.emailDeliveries ||= [];
    cache.passwordResetChallenges ||= [];
  }
}

export function readDB(): DatabaseSchema {
  if (!cache) {
    throw new Error("Database not initialized. Call initDatabase() before handling requests.");
  }
  return cache;
}

export function writeDB(db: DatabaseSchema): void {
  cache = db;

  if (mongoDb) {
    const activeDb = mongoDb;
    const snapshot = structuredClone(db);
    writeQueue = writeQueue
      .then(() => persistToMongo(activeDb, snapshot))
      .catch((err) => {
        console.error("[MongoDB] Failed to persist database update:", err);
      });
  } else {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  }
}
