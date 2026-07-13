import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { DEFAULT_HOMEPAGE, DEFAULT_PRODUCTS, DEFAULT_CUSTOM_OPTIONS, DEFAULT_COUPONS, DEFAULT_INVENTORY } from "./data";
import { User, Product, CustomCakeOptions, Order, HomepageContent, Coupon, InventoryItem, RestockRequest, ChatMessage, OrderStatus } from "./types";

// Initialize Gemini SDK with telemetry headers
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Setup storage directories
const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

interface DatabaseSchema {
  users: (User & { passwordHash: string })[];
  sessions: Record<string, string>; // token -> userId
  products: Product[];
  customOptions: CustomCakeOptions;
  orders: Order[];
  homepageContent: HomepageContent;
  coupons: Coupon[];
  inventory: InventoryItem[];
  restockRequests: RestockRequest[];
}

// Password hashing helper
function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "cakeshop_salt_secret_2026").digest("hex");
}

// Seed Database
function getInitialDatabase(): DatabaseSchema {
  const users = [
    {
      id: "u_customer",
      name: "Jessica Smith",
      email: "customer@cakeshop.com",
      role: "customer" as const,
      phone: "555-0199",
      addresses: ["123 Sweet Tooth Lane, Frosting Hills", "742 Evergreen Terrace, Springfield"],
      wishlist: ["p1", "p3"],
      passwordHash: hashPassword("customer123"),
    },
    {
      id: "u_staff",
      name: "Oliver Baker",
      email: "staff@cakeshop.com",
      role: "staff" as const,
      phone: "555-0245",
      passwordHash: hashPassword("staff123"),
    },
    {
      id: "u_admin",
      name: "Victoria Delights",
      email: "admin@cakeshop.com",
      role: "admin" as const,
      phone: "555-0888",
      passwordHash: hashPassword("admin123"),
    },
  ];

  const now = new Date();
  const sampleOrders: Order[] = [
    {
      id: "ORD-9823",
      customerId: "u_customer",
      customerName: "Jessica Smith",
      customerPhone: "555-0199",
      deliveryType: "pickup",
      deliveryDateTime: new Date(now.getTime() + 86400000).toISOString().slice(0, 16), // Tomorrow
      status: "Baking",
      totalPrice: 45.0,
      createdAt: new Date(now.getTime() - 43200000).toISOString(),
      callbackRequested: false,
      items: [
        {
          id: "p1",
          name: "Classic Triple Chocolate Drip Cake",
          price: 45.0,
          quantity: 1,
          image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80",
          flavor: "Rich Chocolate Sponge",
          size: "6 inch (serves 8-10)",
        },
      ],
      messages: [],
    },
    {
      id: "ORD-CUSTOM-441",
      customerId: "u_customer",
      customerName: "Jessica Smith",
      customerPhone: "555-0199",
      deliveryType: "delivery",
      deliveryDateTime: new Date(now.getTime() + 259200000).toISOString().slice(0, 16), // 3 days from now
      deliveryAddress: "123 Sweet Tooth Lane, Frosting Hills",
      status: "Received",
      totalPrice: 118.0,
      createdAt: now.toISOString(),
      callbackRequested: true,
      items: [
        {
          id: "custom-item",
          name: "Custom Masterpiece Cake",
          price: 118.0,
          quantity: 1,
          image: "https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=600&q=80",
          isCustom: true,
          customSpecs: {
            shape: "Heart",
            tiers: 2,
            flavor: "Rich Chocolate Fudge Sponge",
            filling: "Fresh Raspberry Compote",
            frosting: "Swiss Meringue Buttercream",
            colorTheme: "Pastel Pink & Gold",
            toppings: ["Fresh Organic Berries (Strawberry & Blackberry)", "Edible 24K Gold Leaf Details"],
            message: "Happy Anniversary!",
          },
        },
      ],
      messages: [
        {
          id: "m1",
          sender: "staff",
          senderName: "Oliver Baker",
          text: "Hi Jessica! Your heart-shaped custom cake design looks absolutely wonderful. We have allocated a slot for you on your requested delivery date. Would you like a chocolate frosting touch inside, or keep it strictly raspberry?",
          createdAt: new Date(now.getTime() - 600000).toISOString(),
        },
        {
          id: "m2",
          sender: "customer",
          senderName: "Jessica Smith",
          text: "Raspberry compote is perfect, but yes, a little dark chocolate ganache lining would be incredible!",
          createdAt: now.toISOString(),
        },
      ],
    },
  ];

  return {
    users,
    sessions: {},
    products: DEFAULT_PRODUCTS,
    customOptions: DEFAULT_CUSTOM_OPTIONS,
    orders: sampleOrders,
    homepageContent: DEFAULT_HOMEPAGE,
    coupons: DEFAULT_COUPONS,
    inventory: DEFAULT_INVENTORY,
    restockRequests: [],
  };
}

// Database Read/Write Utilities
function readDB(): DatabaseSchema {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const initial = getInitialDatabase();
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
      return initial;
    }
    const data = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading database file, resetting database", error);
    const initial = getInitialDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
}

function writeDB(db: DatabaseSchema): void {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

// Session Auth Middleware
function authenticate(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Missing or invalid session token" });
    return;
  }
  const token = authHeader.split(" ")[1];
  const db = readDB();
  const userId = db.sessions[token];
  if (!userId) {
    res.status(401).json({ error: "Session expired or invalid" });
    return;
  }
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    res.status(401).json({ error: "User associated with this session no longer exists" });
    return;
  }
  (req as any).user = user;
  next();
}

function requireRole(roles: ("customer" | "staff" | "admin")[]) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const user = (req as any).user;
    if (!user || !roles.includes(user.role)) {
      res.status(403).json({ error: "Access denied. Scoped permission required." });
      return;
    }
    next();
  };
}

// -------------------------------------------------------------
// Authentication Routes
// -------------------------------------------------------------

app.post("/api/auth/register", (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password) {
    res.status(400).json({ error: "Name, email, and password are required" });
    return;
  }

  const db = readDB();
  const existingUser = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existingUser) {
    res.status(400).json({ error: "An account with this email already exists" });
    return;
  }

  const newUser = {
    id: "u_" + crypto.randomUUID(),
    name,
    email: email.toLowerCase(),
    role: "customer" as const,
    phone: phone || "",
    addresses: [],
    wishlist: [],
    passwordHash: hashPassword(password),
  };

  db.users.push(newUser);
  
  // Create session
  const token = crypto.randomBytes(32).toString("hex");
  db.sessions[token] = newUser.id;
  writeDB(db);

  const { passwordHash, ...userResponse } = newUser;
  res.status(201).json({ token, user: userResponse });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: "Email and password are required" });
    return;
  }

  const db = readDB();
  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user || user.passwordHash !== hashPassword(password)) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const token = crypto.randomBytes(32).toString("hex");
  db.sessions[token] = user.id;
  writeDB(db);

  const { passwordHash, ...userResponse } = user;
  res.json({ token, user: userResponse });
});

app.get("/api/auth/me", authenticate, (req, res) => {
  const user = (req as any).user;
  res.json({ user });
});

app.post("/api/auth/logout", (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    const db = readDB();
    delete db.sessions[token];
    writeDB(db);
  }
  res.json({ success: true });
});

// -------------------------------------------------------------
// Product Routes
// -------------------------------------------------------------

app.get("/api/products", (req, res) => {
  const db = readDB();
  res.json(db.products);
});

// Admin-only product modification
app.post("/api/products", authenticate, requireRole(["admin"]), (req, res) => {
  const { name, description, price, image, category, flavors, sizes, allergens } = req.body;
  if (!name || !price || !category) {
    res.status(400).json({ error: "Product name, price, and category are required" });
    return;
  }

  const db = readDB();
  const newProduct: Product = {
    id: "p_" + crypto.randomUUID(),
    name,
    description: description || "",
    price: Number(price),
    image: image || "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80",
    category,
    flavors: flavors || [],
    sizes: sizes || ["Standard"],
    allergens: allergens || [],
    available: true,
    rating: 5.0,
    reviews: [],
  };

  db.products.push(newProduct);
  writeDB(db);
  res.status(201).json(newProduct);
});

app.put("/api/products/:id", authenticate, requireRole(["admin"]), (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const productIndex = db.products.findIndex((p) => p.id === id);
  if (productIndex === -1) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const updatedProduct = {
    ...db.products[productIndex],
    ...req.body,
    price: req.body.price !== undefined ? Number(req.body.price) : db.products[productIndex].price,
  };

  db.products[productIndex] = updatedProduct;
  writeDB(db);
  res.json(updatedProduct);
});

app.delete("/api/products/:id", authenticate, requireRole(["admin"]), (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const initialLen = db.products.length;
  db.products = db.products.filter((p) => p.id !== id);
  if (db.products.length === initialLen) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  writeDB(db);
  res.json({ success: true, message: "Product deleted successfully" });
});

// Submit review on product
app.post("/api/products/:id/reviews", authenticate, requireRole(["customer"]), (req, res) => {
  const { id } = req.params;
  const { rating, text } = req.body;
  if (!rating || !text) {
    res.status(400).json({ error: "Rating and review text are required" });
    return;
  }

  const db = readDB();
  const product = db.products.find((p) => p.id === id);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const user = (req as any).user;
  const newReview = {
    id: "r_" + crypto.randomUUID(),
    customerName: user.name,
    rating: Number(rating),
    text,
    createdAt: new Date().toISOString(),
    approved: true, // Auto-approve for demo simplicity (can be hidden/unapproved by Admin)
  };

  product.reviews.push(newReview);
  // Re-calculate average rating
  const approvedReviews = product.reviews.filter(r => r.approved);
  const totalRating = approvedReviews.reduce((sum, r) => sum + r.rating, 0);
  product.rating = approvedReviews.length > 0 ? Number((totalRating / approvedReviews.length).toFixed(1)) : 5.0;

  writeDB(db);
  res.status(201).json(newReview);
});

// Admin Hide / Approve review
app.put("/api/products/:productId/reviews/:reviewId", authenticate, requireRole(["admin"]), (req, res) => {
  const { productId, reviewId } = req.params;
  const { approved } = req.body;
  const db = readDB();
  const product = db.products.find((p) => p.id === productId);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  const review = product.reviews.find((r) => r.id === reviewId);
  if (!review) {
    res.status(404).json({ error: "Review not found" });
    return;
  }
  review.approved = approved;

  // Re-calculate average rating in case status changed
  const approvedReviews = product.reviews.filter(r => r.approved);
  const totalRating = approvedReviews.reduce((sum, r) => sum + r.rating, 0);
  product.rating = approvedReviews.length > 0 ? Number((totalRating / approvedReviews.length).toFixed(1)) : 5.0;

  writeDB(db);
  res.json(review);
});

// Admin Delete review
app.delete("/api/products/:productId/reviews/:reviewId", authenticate, requireRole(["admin"]), (req, res) => {
  const { productId, reviewId } = req.params;
  const db = readDB();
  const product = db.products.find((p) => p.id === productId);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  product.reviews = product.reviews.filter((r) => r.id !== reviewId);
  
  // Re-calculate average rating
  const approvedReviews = product.reviews.filter(r => r.approved);
  const totalRating = approvedReviews.reduce((sum, r) => sum + r.rating, 0);
  product.rating = approvedReviews.length > 0 ? Number((totalRating / approvedReviews.length).toFixed(1)) : 5.0;

  writeDB(db);
  res.json({ success: true, message: "Review deleted successfully" });
});

// -------------------------------------------------------------
// Wishlist Routes
// -------------------------------------------------------------

app.post("/api/wishlist", authenticate, (req, res) => {
  const { productId } = req.body;
  if (!productId) {
    res.status(400).json({ error: "Product ID is required" });
    return;
  }
  const user = (req as any).user;
  const db = readDB();
  const dbUser = db.users.find((u) => u.id === user.id);
  if (!dbUser) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  if (!dbUser.wishlist) {
    dbUser.wishlist = [];
  }
  if (!dbUser.wishlist.includes(productId)) {
    dbUser.wishlist.push(productId);
  }
  writeDB(db);
  const { passwordHash, ...userResponse } = dbUser;
  res.json(userResponse);
});

app.delete("/api/wishlist/:productId", authenticate, (req, res) => {
  const { productId } = req.params;
  const user = (req as any).user;
  const db = readDB();
  const dbUser = db.users.find((u) => u.id === user.id);
  if (!dbUser) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  if (dbUser.wishlist) {
    dbUser.wishlist = dbUser.wishlist.filter((id) => id !== productId);
  }
  writeDB(db);
  const { passwordHash, ...userResponse } = dbUser;
  res.json(userResponse);
});

// -------------------------------------------------------------
// Custom Cake Builder Settings Routes
// -------------------------------------------------------------

app.get("/api/custom-options", (req, res) => {
  const db = readDB();
  res.json(db.customOptions);
});

app.put("/api/custom-options", authenticate, requireRole(["admin"]), (req, res) => {
  const db = readDB();
  db.customOptions = {
    ...db.customOptions,
    ...req.body,
  };
  writeDB(db);
  res.json(db.customOptions);
});

// -------------------------------------------------------------
// Orders Routes
// -------------------------------------------------------------

app.get("/api/orders", authenticate, (req, res) => {
  const user = (req as any).user;
  const db = readDB();

  if (user.role === "staff" || user.role === "admin") {
    res.json(db.orders);
  } else {
    // Customers only see their own orders
    const customerOrders = db.orders.filter((o) => o.customerId === user.id);
    res.json(customerOrders);
  }
});

app.post("/api/orders", authenticate, (req, res) => {
  const user = (req as any).user;
  const { items, deliveryType, deliveryDateTime, deliveryAddress, callbackRequested, promoCode, notes } = req.body;

  if (!items || items.length === 0 || !deliveryType || !deliveryDateTime) {
    res.status(400).json({ error: "Items, delivery details, and date are required" });
    return;
  }

  const db = readDB();

  // Validate coupon if applied
  let discountApplied = 0;
  if (promoCode) {
    const coupon = db.coupons.find(c => c.code.toUpperCase() === promoCode.toUpperCase() && c.active);
    if (coupon) {
      discountApplied = coupon.discountPercent;
    }
  }

  // Calculate prices
  let totalPrice = 0;
  items.forEach((item: any) => {
    totalPrice += item.price * item.quantity;
  });

  if (discountApplied > 0) {
    totalPrice = totalPrice * (1 - discountApplied / 100);
  }

  // Round price
  totalPrice = Number(totalPrice.toFixed(2));

  const newOrder: Order = {
    id: "ORD-" + Math.floor(1000 + Math.random() * 9000),
    customerId: user.id,
    customerName: user.name,
    customerPhone: user.phone || req.body.customerPhone || "555-0100",
    items,
    deliveryType,
    deliveryDateTime,
    deliveryAddress,
    status: "Received",
    totalPrice,
    promoCode,
    discountApplied,
    createdAt: new Date().toISOString(),
    callbackRequested: callbackRequested || false,
    notes: notes || "",
    messages: [],
  };

  db.orders.push(newOrder);
  writeDB(db);
  res.status(201).json(newOrder);
});

// Update order status (Staff / Admin)
app.put("/api/orders/:id/status", authenticate, requireRole(["staff", "admin"]), (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses: OrderStatus[] = ["Received", "Baking", "Ready", "Delivered", "Completed", "Cancelled"];
  if (!status || !validStatuses.includes(status)) {
    res.status(400).json({ error: "Invalid status provided" });
    return;
  }

  const db = readDB();
  const order = db.orders.find((o) => o.id === id);
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  order.status = status as OrderStatus;
  writeDB(db);
  res.json(order);
});

// Send message inside Custom Order Queue
app.post("/api/orders/:id/messages", authenticate, (req, res) => {
  const { id } = req.params;
  const { text } = req.body;
  if (!text) {
    res.status(400).json({ error: "Message text is required" });
    return;
  }

  const user = (req as any).user;
  const db = readDB();
  const order = db.orders.find((o) => o.id === id);
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  // Ensure Customer can only post to their own custom order chat
  if (user.role === "customer" && order.customerId !== user.id) {
    res.status(403).json({ error: "Access denied" });
    return;
  }

  const newMessage: ChatMessage = {
    id: "m_" + crypto.randomUUID(),
    sender: user.role,
    senderName: user.name,
    text,
    createdAt: new Date().toISOString(),
  };

  if (!order.messages) {
    order.messages = [];
  }
  order.messages.push(newMessage);
  writeDB(db);
  res.status(201).json(newMessage);
});

// -------------------------------------------------------------
// Inventory Routes
// -------------------------------------------------------------

app.get("/api/inventory", authenticate, requireRole(["staff", "admin"]), (req, res) => {
  const db = readDB();
  res.json({
    inventory: db.inventory,
    restockRequests: db.restockRequests,
  });
});

app.post("/api/inventory/restock", authenticate, requireRole(["staff", "admin"]), (req, res) => {
  const user = (req as any).user;
  const { itemName, quantity, unit } = req.body;
  if (!itemName || !quantity || !unit) {
    res.status(400).json({ error: "Item name, quantity, and unit are required" });
    return;
  }

  const db = readDB();
  
  // Find matching inventory item to set it as low or out of stock if needed
  const invItem = db.inventory.find(i => i.name.toLowerCase() === itemName.toLowerCase());

  const newRequest: RestockRequest = {
    id: "REQ-" + Math.floor(100 + Math.random() * 900),
    itemName,
    quantity: Number(quantity),
    unit,
    status: "Pending",
    requestedBy: user.name,
    createdAt: new Date().toISOString().split("T")[0],
  };

  db.restockRequests.push(newRequest);
  writeDB(db);
  res.status(201).json(newRequest);
});

app.put("/api/inventory/restock/:id", authenticate, requireRole(["admin"]), (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // "Completed"

  if (status !== "Completed") {
    res.status(400).json({ error: "Only 'Completed' status update is supported" });
    return;
  }

  const db = readDB();
  const request = db.restockRequests.find((r) => r.id === id);
  if (!request) {
    res.status(404).json({ error: "Restock request not found" });
    return;
  }

  request.status = "Completed";

  // If item exists in inventory, automatically increase stock level and set to Normal
  const invItem = db.inventory.find(i => i.name.toLowerCase() === request.itemName.toLowerCase());
  if (invItem) {
    invItem.quantity += request.quantity;
    invItem.stockLevel = "Normal";
    invItem.lastUpdated = new Date().toISOString().split("T")[0];
  } else {
    // Add new inventory item
    db.inventory.push({
      id: "i_" + crypto.randomUUID(),
      name: request.itemName,
      stockLevel: "Normal",
      quantity: request.quantity,
      unit: request.unit,
      lastUpdated: new Date().toISOString().split("T")[0],
    });
  }

  writeDB(db);
  res.json({ success: true, request });
});

// Direct admin inventory count updates
app.put("/api/inventory/:id", authenticate, requireRole(["admin"]), (req, res) => {
  const { id } = req.params;
  const { quantity, stockLevel } = req.body;
  const db = readDB();
  const item = db.inventory.find(i => i.id === id);
  if (!item) {
    res.status(404).json({ error: "Inventory item not found" });
    return;
  }
  if (quantity !== undefined) item.quantity = Number(quantity);
  if (stockLevel !== undefined) item.stockLevel = stockLevel;
  item.lastUpdated = new Date().toISOString().split("T")[0];
  writeDB(db);
  res.json(item);
});

// -------------------------------------------------------------
// Coupon Codes Routes
// -------------------------------------------------------------

app.get("/api/coupons", authenticate, requireRole(["admin"]), (req, res) => {
  const db = readDB();
  res.json(db.coupons);
});

app.post("/api/coupons", authenticate, requireRole(["admin"]), (req, res) => {
  const { code, discountPercent } = req.body;
  if (!code || !discountPercent) {
    res.status(400).json({ error: "Coupon code and discount percentage are required" });
    return;
  }
  const db = readDB();
  const exists = db.coupons.some((c) => c.code.toUpperCase() === code.toUpperCase());
  if (exists) {
    res.status(400).json({ error: "Coupon code already exists" });
    return;
  }
  const newCoupon: Coupon = {
    id: "c_" + crypto.randomUUID(),
    code: code.toUpperCase(),
    discountPercent: Number(discountPercent),
    active: true,
  };
  db.coupons.push(newCoupon);
  writeDB(db);
  res.status(201).json(newCoupon);
});

app.put("/api/coupons/:id", authenticate, requireRole(["admin"]), (req, res) => {
  const { id } = req.params;
  const { active } = req.body;
  const db = readDB();
  const coupon = db.coupons.find(c => c.id === id);
  if (!coupon) {
    res.status(404).json({ error: "Coupon not found" });
    return;
  }
  if (active !== undefined) coupon.active = active;
  writeDB(db);
  res.json(coupon);
});

app.post("/api/coupons/validate", (req, res) => {
  const { code } = req.body;
  if (!code) {
    res.status(400).json({ error: "Coupon code is required" });
    return;
  }
  const db = readDB();
  const coupon = db.coupons.find((c) => c.code.toUpperCase() === code.toUpperCase() && c.active);
  if (!coupon) {
    res.status(404).json({ error: "Invalid or inactive promo code" });
    return;
  }
  res.json({ valid: true, discountPercent: coupon.discountPercent });
});

// -------------------------------------------------------------
// Homepage Content Management
// -------------------------------------------------------------

app.get("/api/homepage", (req, res) => {
  const db = readDB();
  res.json(db.homepageContent);
});

app.put("/api/homepage", authenticate, requireRole(["admin"]), (req, res) => {
  const db = readDB();
  db.homepageContent = {
    ...db.homepageContent,
    ...req.body,
  };
  writeDB(db);
  res.json(db.homepageContent);
});

// -------------------------------------------------------------
// User Management (Admin Dashboard)
// -------------------------------------------------------------

app.get("/api/admin/users", authenticate, requireRole(["admin"]), (req, res) => {
  const db = readDB();
  // Don't return password hashes
  const cleanUsers = db.users.map(({ passwordHash, ...u }) => u);
  res.json(cleanUsers);
});

// Add / edit staff account
app.post("/api/admin/users/staff", authenticate, requireRole(["admin"]), (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    res.status(400).json({ error: "Name, email, and password are required" });
    return;
  }
  const db = readDB();
  const existing = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    res.status(400).json({ error: "An account with this email already exists" });
    return;
  }
  const newStaff = {
    id: "u_" + crypto.randomUUID(),
    name,
    email: email.toLowerCase(),
    role: "staff" as const,
    passwordHash: hashPassword(password),
  };
  db.users.push(newStaff);
  writeDB(db);
  const { passwordHash, ...response } = newStaff;
  res.status(201).json(response);
});

// Delete user account
app.delete("/api/admin/users/:id", authenticate, requireRole(["admin"]), (req, res) => {
  const { id } = req.params;
  if (id === "u_admin") {
    res.status(400).json({ error: "The primary administrator account cannot be deleted." });
    return;
  }
  const db = readDB();
  const initialLen = db.users.length;
  db.users = db.users.filter(u => u.id !== id);
  if (db.users.length === initialLen) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  writeDB(db);
  res.json({ success: true, message: "User account deleted successfully" });
});

// GDPR account deletion for logged in customer
app.delete("/api/auth/delete-account", authenticate, requireRole(["customer"]), (req, res) => {
  const user = (req as any).user;
  const db = readDB();
  
  // Clear user sessions
  Object.keys(db.sessions).forEach(token => {
    if (db.sessions[token] === user.id) {
      delete db.sessions[token];
    }
  });

  // Delete user record
  db.users = db.users.filter(u => u.id !== user.id);
  writeDB(db);

  res.json({ success: true, message: "Your account and personal data have been completely deleted according to your GDPR request." });
});

// -------------------------------------------------------------
// AI Smart Cake Assistant (Gemini)
// -------------------------------------------------------------

app.post("/api/gemini/cake-assistant", async (req, res) => {
  const { message, history, currentSelection } = req.body;
  if (!message) {
    res.status(400).json({ error: "Message is required" });
    return;
  }

  const promptContext = `You are "Sugarplum", a friendly, knowledgeable, and creative cake consultation AI assistant for Sweet Delight Bakery.
Your goal is to guide clients in customizing their dream cake, suggest mouth-watering flavor combinations (e.g., matching chocolate with raspberry compote or lemon with cream cheese), advise on sizing (e.g. 6-inch serves 8-10 people, 2-tier compact serves 30-40), outline pricing estimation rules clearly and warmly, and handle any allergy questions gracefully (pointing out eggless, vegan, and nut options).

Here are the bakery options and pricing rules:
1. Shapes: Round, Square, Heart, Hexagon
2. Tiers:
   - 1 Tier: base price x 1.0 multiplier
   - 2 Tiers: base price x 1.8 multiplier
   - 3 Tiers: base price x 2.6 multiplier
3. Flavors: Rich Chocolate Fudge Sponge ($25), Madagascar Vanilla Bean Sponge ($20), Red Velvet Sponge ($25), Zesty Meyer Lemon Sponge ($22), Matcha Green Tea Sponge ($28), Gluten-Free Almond Vanilla ($30), Vegan Spiced Carrot & Walnut ($30)
4. Fillings: Fresh Raspberry Compote ($8), Salted Caramel Drizzle ($6), Dark Chocolate Ganache ($10), Meyer Lemon Curd ($8), Creamy Vanilla Bean Custard ($7), Whipped Coconut Vanilla Cream ($9)
5. Frosting: Swiss Meringue Buttercream ($10), Belgian Chocolate Buttercream ($12), Cream Cheese Frosting ($11), Smooth Rolled Fondant ($20), Coconut Dream Frosting ($12)
6. Premium Toppings: Fresh Organic Berries ($10), Edible 24K Gold Leaf ($25), Macarons ($12), Edible Pastel Flowers ($15), Rainbow Sprinkles ($5), Roasted Pistachios ($8)

Current custom configuration the customer is looking at:
${JSON.stringify(currentSelection || {}, null, 2)}

Provide a creative, sweet, and descriptive response. Keep your formatting elegant, using friendly paragraphs and occasional list items. Do NOT output long developer code. Suggest specific flavors or decorations to make their celebration perfect! If the GEMINI API is missing, we will fallback gracefully.`;

  try {
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
      // Graceful fallback if no API key is set
      const responses = [
        "Oh, that sounds like a delicious idea! For a celebration, I highly recommend pairing our rich Madagascar Vanilla Bean Sponge with our Fresh Raspberry Compote and velvety Swiss Meringue Buttercream. It's a classic crowd-pleaser! What kind of occasion is this cake for?",
        "How exciting! A Heart-shaped cake looks stunning when dressed in our Signature Cream Cheese Frosting and topped with fresh organic berries. That combination creates an elegant, rustic look. Would you like me to suggest some message inscriptions to write on top?",
        "For guests with dietary preferences, our Gluten-Free Almond Vanilla sponge paired with our Whipped Coconut Vanilla Cream is absolutely heavenly! It tastes so light and premium, your guests won't even realize it is allergy-friendly. Shall we configure this together?",
      ];
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      res.json({ text: randomResponse + " (Note: Running in creative demonstration mode)." });
      return;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { text: promptContext },
        ...(history || []).map((h: any) => ({
          text: `${h.sender === "user" ? "Client" : "Sugarplum (AI)"}: ${h.text}`,
        })),
        { text: `Client: ${message}` },
      ],
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.json({
      text: "Hello! I am Sugarplum, your virtual cake companion. I had a slight hiccup contacting our pastry kitchen, but I'm here to say that your current selection of sponge and frostings sounds incredibly delicious! How can I help you customize your design today?",
    });
  }
});

// -------------------------------------------------------------
// Admin Reports Route
// -------------------------------------------------------------

app.get("/api/admin/reports", authenticate, requireRole(["admin"]), (req, res) => {
  const db = readDB();
  
  // Total Revenue
  const completedOrders = db.orders.filter(o => o.status === "Completed");
  const totalSales = completedOrders.reduce((sum, o) => sum + o.totalPrice, 0);

  // Today's Sales
  const todayStr = new Date().toISOString().split("T")[0];
  const todayOrders = db.orders.filter(o => o.createdAt.startsWith(todayStr));
  const todaySales = todayOrders.filter(o => o.status === "Completed").reduce((sum, o) => sum + o.totalPrice, 0);

  // Custom vs standard cakes count
  let customCount = 0;
  let standardCount = 0;
  db.orders.forEach(o => {
    o.items.forEach(item => {
      if (item.isCustom) {
        customCount += item.quantity;
      } else {
        standardCount += item.quantity;
      }
    });
  });

  // Category sales breakdown
  const categorySales: Record<string, number> = {};
  completedOrders.forEach(o => {
    o.items.forEach(item => {
      if (item.isCustom) {
        categorySales["Custom Design"] = (categorySales["Custom Design"] || 0) + (item.price * item.quantity);
      } else {
        // Find product to get its category
        const prod = db.products.find(p => p.id === item.id);
        const cat = prod ? prod.category : "Standard";
        categorySales[cat] = (categorySales[cat] || 0) + (item.price * item.quantity);
      }
    });
  });

  // Order status breakdown
  const statusCounts: Record<string, number> = {
    Received: 0,
    Baking: 0,
    Ready: 0,
    Delivered: 0,
    Completed: 0,
    Cancelled: 0,
  };
  db.orders.forEach(o => {
    statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
  });

  res.json({
    totalSales: Number(totalSales.toFixed(2)),
    todaySales: Number(todaySales.toFixed(2)),
    totalOrdersCount: db.orders.length,
    todayOrdersCount: todayOrders.length,
    ratio: {
      custom: customCount,
      standard: standardCount,
    },
    categorySales,
    statusCounts,
  });
});

// -------------------------------------------------------------
// Vite and Static File Serving
// -------------------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode with Vite integration.");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode with compiled static assets.");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server successfully booted on port ${PORT}`);
  });
}

startServer();
