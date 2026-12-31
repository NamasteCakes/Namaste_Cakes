import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";

dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), "server", ".env") });
import crypto from "crypto";
import { GoogleGenAI } from "@google/genai";
import { DEFAULT_HOMEPAGE, DEFAULT_PRODUCTS, DEFAULT_CUSTOM_OPTIONS, DEFAULT_COUPONS, DEFAULT_INVENTORY, DEFAULT_FESTIVALS, DEFAULT_ADDONS } from "./data";
import { User, Product, CustomCakeOptions, Order, HomepageContent, Coupon, InventoryItem, RestockRequest, ChatMessage, OrderStatus, DeliveryZone, FestivalEvent, AddonGiftItem, Inquiry } from "./types";
import { initDatabase, readDB, writeDB, DatabaseSchema } from "./db";
import { uploadImageToCloudinary, uploadImagesToCloudinary, deleteImageFromCloudinary, isCloudinaryConfigured } from "./cloudinary";
import { hashPassword, needsPasswordHashUpgrade, verifyPassword } from "./passwords";
import { hashResetCode, requirePasswordResetSecret, verifyResetCode } from "./passwordResetCrypto";
import {
  dispatchEmailById,
  enqueueOrderDeliveredEmail,
  enqueueInquiryEmail,
  enqueueOrderPlacedEmails,
  enqueueOrderReadyEmail,
  enqueuePasswordResetEmail,
  enqueueRegistrationEmail,
  startEmailRetryWorker,
  transactionalEmailService,
} from "./emailService";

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
const PORT = Number(process.env.PORT) || 3000;

const rawOrigins = [
  ...(process.env.APP_URL || "").split(","),
  ...(process.env.FRONTEND_URL || "").split(","),
  process.env.RENDER_EXTERNAL_URL || "",
  "http://localhost:3000",
  "http://localhost:5173",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:5173",
];
const allowedOrigins = rawOrigins
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter((origin) => Boolean(origin && origin !== "MY_APP_URL"));

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        callback(null, true);
        return;
      }
      const normalized = origin.replace(/\/+$/, "");
      const isAllowedNetlify = /^https:\/\/[a-z0-9-]+\.netlify\.app$/i.test(normalized);
      const isAllowedRender = /^https:\/\/[a-z0-9-]+\.onrender\.com$/i.test(normalized);
      if (allowedOrigins.includes(normalized) || isAllowedNetlify || isAllowedRender) {
        callback(null, true);
      } else {
        callback(new Error(`Not allowed by CORS: ${origin}`));
      }
    },
  })
);
app.use(express.json({ limit: "15mb" }));

// General sliding-window rate limiter for sensitive endpoints
const rateLimitStore = new Map<string, number[]>();
function createRateLimiter(maxRequests: number, windowMs: number) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const key = `${req.path}:${req.ip || "unknown"}`;
    const now = Date.now();
    const timestamps = (rateLimitStore.get(key) || []).filter((ts) => now - ts < windowMs);
    if (timestamps.length >= maxRequests) {
      rateLimitStore.set(key, timestamps);
      res.status(429).json({ error: "Too many requests. Please try again later." });
      return;
    }
    timestamps.push(now);
    rateLimitStore.set(key, timestamps);
    next();
  };
}

const authRateLimiter = createRateLimiter(20, 15 * 60 * 1000);
const writeRateLimiter = createRateLimiter(30, 15 * 60 * 1000);

const PASSWORD_RESET_CODE_TTL_MS = 10 * 60 * 1000;
const PASSWORD_RESET_REQUEST_COOLDOWN_MS = 60 * 1000;
const PASSWORD_RESET_REQUEST_WINDOW_MS = 60 * 60 * 1000;
const PASSWORD_RESET_MAX_REQUESTS_PER_USER = 5;
const PASSWORD_RESET_MAX_REQUESTS_PER_IP = 10;
const PASSWORD_RESET_MAX_ATTEMPTS = 5;
const PASSWORD_RESET_GENERIC_MESSAGE = "If an account matches that email, a verification code will be sent.";
const passwordResetRequestsByIp = new Map<string, number[]>();

function consumePasswordResetIpLimit(ip: string, now: number): boolean {
  const recentRequests = (passwordResetRequestsByIp.get(ip) || []).filter(
    (timestamp) => now - timestamp < PASSWORD_RESET_REQUEST_WINDOW_MS,
  );
  if (recentRequests.length >= PASSWORD_RESET_MAX_REQUESTS_PER_IP) {
    passwordResetRequestsByIp.set(ip, recentRequests);
    return false;
  }

  recentRequests.push(now);
  passwordResetRequestsByIp.set(ip, recentRequests);
  return true;
}

function invalidateResetChallenge(db: DatabaseSchema, challengeId: string, status: "invalidated" | "locked") {
  const challenge = db.passwordResetChallenges.find((candidate) => candidate.id === challengeId);
  if (challenge) challenge.status = status;

  const delivery = db.emailDeliveries.find((candidate) => candidate.id === `password-reset/${challengeId}`);
  if (delivery && delivery.status === "pending") {
    delivery.status = "failed";
    delivery.encryptedContent = undefined;
    delivery.lastError = "Password reset challenge is no longer active";
  }
}

// Seed Database
function getInitialDatabase(): DatabaseSchema {
  return {
    users: [],
    sessions: {},
    products: DEFAULT_PRODUCTS,
    customOptions: DEFAULT_CUSTOM_OPTIONS,
    orders: [],
    homepageContent: DEFAULT_HOMEPAGE,
    coupons: DEFAULT_COUPONS,
    inventory: DEFAULT_INVENTORY,
    restockRequests: [],
    deliveryZones: [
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
    ],
    festivals: DEFAULT_FESTIVALS,
    addons: DEFAULT_ADDONS,
    emailDeliveries: [],
    passwordResetChallenges: [],
  };
}

function isLocationVisibleToCustomers(zone: DeliveryZone): boolean {
  return zone.visibleToCustomers ?? zone.name.trim().toLowerCase() === "amsterdam";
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

function requireRole(roles: ("customer" | "shopowner")[]) {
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

app.post("/api/auth/register", authRateLimiter, (req, res) => {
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
  const signupTime = new Date().toISOString();
  const registrationEmailId = enqueueRegistrationEmail(db.emailDeliveries, newUser, signupTime);
  writeDB(db);
  dispatchEmailById(registrationEmailId);

  const { passwordHash, ...userResponse } = newUser;
  res.status(201).json({ token, user: userResponse });
});

// Register as Shop Owner (requires passcode)
app.post("/api/auth/register-shopowner", (req, res) => {
  const { name, email, password, phone, passcode } = req.body;

  if (!name || !email || !password) {
    res.status(400).json({ error: "Name, email, and password are required" });
    return;
  }
  const SHOP_OWNER_PASSCODE = process.env.SHOP_OWNER_PASSCODE;
  if (!SHOP_OWNER_PASSCODE) {
    res.status(503).json({ error: "Shop owner registration is not configured" });
    return;
  }
  if (passcode !== SHOP_OWNER_PASSCODE) {
    res.status(403).json({ error: "Invalid shop owner passcode" });
    return;
  }

  const db = readDB();
  const existingUser = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existingUser) {
    res.status(400).json({ error: "An account with this email already exists" });
    return;
  }

  const newOwner = {
    id: "u_" + crypto.randomUUID(),
    name,
    email: email.toLowerCase(),
    role: "shopowner" as const,
    phone: phone || "",
    passwordHash: hashPassword(password),
  };

  db.users.push(newOwner);
  const token = crypto.randomBytes(32).toString("hex");
  db.sessions[token] = newOwner.id;
  const signupTime = new Date().toISOString();
  const registrationEmailId = enqueueRegistrationEmail(db.emailDeliveries, newOwner, signupTime);
  writeDB(db);
  dispatchEmailById(registrationEmailId);
  const { passwordHash, ...userResponse } = newOwner;
  res.status(201).json({ token, user: userResponse });
});

app.post("/api/auth/login", authRateLimiter, (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: "Email and password are required" });
    return;
  }

  const db = readDB();
  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user || !verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  if (needsPasswordHashUpgrade(user.passwordHash)) {
    user.passwordHash = hashPassword(password);
  }
  const token = crypto.randomBytes(32).toString("hex");
  db.sessions[token] = user.id;
  writeDB(db);

  const { passwordHash, ...userResponse } = user;
  res.json({ token, user: userResponse });
});

app.post("/api/auth/forgot-password", (req, res) => {
  const now = Date.now();
  const clientIp = req.ip || "unknown";
  if (!consumePasswordResetIpLimit(clientIp, now)) {
    res.status(202).json({ message: PASSWORD_RESET_GENERIC_MESSAGE });
    return;
  }

  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: "Enter a valid email address." });
    return;
  }

  try {
    requirePasswordResetSecret();
  } catch (error) {
    console.error("[Auth] Password reset is unavailable:", error);
    res.status(503).json({ error: "Password reset is temporarily unavailable. Please try again later." });
    return;
  }

  const db = readDB();
  const user = db.users.find((candidate) => candidate.email.toLowerCase() === email);
  if (user) {
    const recentChallenges = db.passwordResetChallenges.filter(
      (challenge) =>
        challenge.userId === user.id &&
        now - Date.parse(challenge.createdAt) < PASSWORD_RESET_REQUEST_WINDOW_MS,
    );
    const mostRecentChallenge = recentChallenges.reduce<DatabaseSchema["passwordResetChallenges"][number] | null>(
      (latest, challenge) =>
        !latest || Date.parse(challenge.createdAt) > Date.parse(latest.createdAt) ? challenge : latest,
      null,
    );

    if (
      recentChallenges.length < PASSWORD_RESET_MAX_REQUESTS_PER_USER &&
      (!mostRecentChallenge ||
        now - Date.parse(mostRecentChallenge.createdAt) >= PASSWORD_RESET_REQUEST_COOLDOWN_MS)
    ) {
      for (const challenge of db.passwordResetChallenges) {
        if (challenge.userId === user.id && challenge.status === "active") {
          invalidateResetChallenge(db, challenge.id, "invalidated");
        }
      }

      const challengeId = `pr_${crypto.randomUUID()}`;
      const code = crypto.randomInt(100_000, 1_000_000).toString();
      const createdAt = new Date(now).toISOString();
      const expiresAt = new Date(now + PASSWORD_RESET_CODE_TTL_MS).toISOString();
      db.passwordResetChallenges.push({
        id: challengeId,
        userId: user.id,
        codeHash: hashResetCode(challengeId, code),
        createdAt,
        expiresAt,
        attempts: 0,
        status: "active",
      });
      const deliveryId = enqueuePasswordResetEmail(
        db.emailDeliveries,
        user.email,
        challengeId,
        code,
        createdAt,
        expiresAt,
      );
      if (!deliveryId) {
        invalidateResetChallenge(db, challengeId, "invalidated");
      }

      writeDB(db);
      dispatchEmailById(deliveryId);
    }
  }

  res.status(202).json({ message: PASSWORD_RESET_GENERIC_MESSAGE });
});

app.post("/api/auth/reset-password", (req, res) => {
  const { code, newPassword } = req.body || {};
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (
    !email ||
    email.length > 254 ||
    typeof code !== "string" ||
    !/^\d{6}$/.test(code) ||
    typeof newPassword !== "string" ||
    newPassword.length < 8 ||
    newPassword.length > 128
  ) {
    res.status(400).json({ error: "Enter a valid email, six-digit code, and password of at least 8 characters." });
    return;
  }

  try {
    requirePasswordResetSecret();
  } catch (error) {
    console.error("[Auth] Password reset is unavailable:", error);
    res.status(503).json({ error: "Password reset is temporarily unavailable. Please try again later." });
    return;
  }

  const db = readDB();
  const user = db.users.find((candidate) => candidate.email.toLowerCase() === email);
  const now = Date.now();
  const challenge = user
    ? db.passwordResetChallenges
        .filter((candidate) => candidate.userId === user.id && candidate.status === "active")
        .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt))[0]
    : undefined;

  if (!user || !challenge || Date.parse(challenge.expiresAt) <= now) {
    if (challenge && Date.parse(challenge.expiresAt) <= now) {
      invalidateResetChallenge(db, challenge.id, "invalidated");
      writeDB(db);
    }
    res.status(400).json({ error: "Invalid or expired verification code." });
    return;
  }

  if (!verifyResetCode(challenge.id, code, challenge.codeHash)) {
    challenge.attempts += 1;
    if (challenge.attempts >= PASSWORD_RESET_MAX_ATTEMPTS) {
      invalidateResetChallenge(db, challenge.id, "locked");
    }
    writeDB(db);
    res.status(400).json({ error: "Invalid or expired verification code." });
    return;
  }

  user.passwordHash = hashPassword(newPassword);
  challenge.status = "used";
  for (const otherChallenge of db.passwordResetChallenges) {
    if (otherChallenge.userId === user.id && otherChallenge.status === "active") {
      invalidateResetChallenge(db, otherChallenge.id, "invalidated");
    }
  }
  for (const [token, userId] of Object.entries(db.sessions)) {
    if (userId === user.id) delete db.sessions[token];
  }
  writeDB(db);

  res.json({ message: "Password changed. Sign in with your new password." });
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
app.post("/api/products", authenticate, requireRole(["shopowner"]), async (req, res) => {
  const { name, description, price, image, category, flavors, sizes, allergens } = req.body;
  if (!name || !price || !category) {
    res.status(400).json({ error: "Product name, price, and category are required" });
    return;
  }

  const rawImage = image || "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80";
  const hostedImage = await uploadImageToCloudinary(rawImage, "products");

  const db = readDB();
  const newProduct: Product = {
    id: "p_" + crypto.randomUUID(),
    name,
    description: description || "",
    price: Number(price),
    image: hostedImage,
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

app.put("/api/products/:id", authenticate, requireRole(["shopowner"]), async (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const productIndex = db.products.findIndex((p) => p.id === id);
  if (productIndex === -1) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const oldImage = db.products[productIndex].image;
  const body = { ...req.body };
  if (body.image) {
    body.image = await uploadImageToCloudinary(body.image, "products");
  }

  // Delete old Cloudinary image if it was replaced or cleared
  if (body.image !== undefined && oldImage && body.image !== oldImage) {
    await deleteImageFromCloudinary(oldImage);
  }

  const updatedProduct = {
    ...db.products[productIndex],
    ...body,
    price: body.price !== undefined ? Number(body.price) : db.products[productIndex].price,
  };

  db.products[productIndex] = updatedProduct;
  writeDB(db);
  res.json(updatedProduct);
});

app.delete("/api/products/:id", authenticate, requireRole(["shopowner"]), async (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const productToDelete = db.products.find((p) => p.id === id);
  if (!productToDelete) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  db.products = db.products.filter((p) => p.id !== id);
  writeDB(db);

  if (productToDelete.image) {
    await deleteImageFromCloudinary(productToDelete.image);
  }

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
app.put("/api/products/:productId/reviews/:reviewId", authenticate, requireRole(["shopowner"]), (req, res) => {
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
app.delete("/api/products/:productId/reviews/:reviewId", authenticate, requireRole(["shopowner"]), (req, res) => {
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
// Dual Festival, Celebration Addon & Pickup Store Routes
// -------------------------------------------------------------

app.get("/api/festivals", (req, res) => {
  const db = readDB();
  res.json(db.festivals || DEFAULT_FESTIVALS);
});

app.get("/api/addons", (req, res) => {
  const db = readDB();
  res.json(db.addons || DEFAULT_ADDONS);
});

app.post("/api/addons", authenticate, requireRole(["shopowner"]), async (req, res) => {
  const { name, name_nl, price, image } = req.body || {};
  const numericPrice = Number(price);
  if (!String(name || "").trim() || price === undefined || price === null || String(price).trim() === "" ||
    !Number.isFinite(numericPrice) || numericPrice < 0 || !String(image || "").trim()) {
    res.status(400).json({ error: "Gift name, a non-negative price, and image are required." });
    return;
  }

  const db = readDB();
  db.addons ||= [...DEFAULT_ADDONS];
  const addon: AddonGiftItem = {
    id: `ad_${crypto.randomUUID()}`,
    name: String(name).trim(),
    name_nl: String(name_nl || "").trim() || undefined,
    price: numericPrice,
    quantity: 1,
    image: await uploadImageToCloudinary(String(image).trim(), "celebration-gifts"),
  };
  db.addons.push(addon);
  writeDB(db);
  res.status(201).json(addon);
});

app.put("/api/addons/:id", authenticate, requireRole(["shopowner"]), async (req, res) => {
  const db = readDB();
  db.addons ||= [...DEFAULT_ADDONS];
  const addonIndex = db.addons.findIndex((addon) => addon.id === req.params.id);
  if (addonIndex === -1) {
    res.status(404).json({ error: "Celebration gift not found." });
    return;
  }

  const body = req.body || {};
  const currentAddon = db.addons[addonIndex];
  const numericPrice = body.price !== undefined ? Number(body.price) : currentAddon.price;
  const name = body.name !== undefined ? String(body.name).trim() : currentAddon.name;
  const image = body.image !== undefined ? String(body.image).trim() : currentAddon.image;
  if (!name || (body.price !== undefined && (body.price === null || String(body.price).trim() === "")) ||
    !Number.isFinite(numericPrice) || numericPrice < 0 || !image) {
    res.status(400).json({ error: "Gift name, a non-negative price, and image are required." });
    return;
  }

  const uploadedImage = image === currentAddon.image
    ? image
    : await uploadImageToCloudinary(image, "celebration-gifts");
  const updatedAddon: AddonGiftItem = {
    ...currentAddon,
    name,
    name_nl: body.name_nl !== undefined ? String(body.name_nl).trim() || undefined : currentAddon.name_nl,
    price: numericPrice,
    image: uploadedImage,
  };
  db.addons[addonIndex] = updatedAddon;
  writeDB(db);
  res.json(updatedAddon);
});

app.delete("/api/addons/:id", authenticate, requireRole(["shopowner"]), async (req, res) => {
  const db = readDB();
  db.addons ||= [...DEFAULT_ADDONS];
  const addon = db.addons.find((item) => item.id === req.params.id);
  if (!addon) {
    res.status(404).json({ error: "Celebration gift not found." });
    return;
  }

  db.addons = db.addons.filter((item) => item.id !== req.params.id);
  writeDB(db);
  if (addon.image.includes("res.cloudinary.com")) await deleteImageFromCloudinary(addon.image);
  res.json({ success: true });
});

app.get("/api/pickup-outlets", (req, res) => {
  const db = readDB();
  res.json((db.deliveryZones || []).filter(isLocationVisibleToCustomers).map((zone) => ({
    id: zone.id || `outlet_${zone.name.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`,
    name: zone.outletName || `${zone.name} Bakery Outlet`,
    address: zone.address || (zone.name === "Amsterdam" ? "Prins Hendrikkade 25, 1012 TM Amsterdam" : zone.name),
    city: zone.name,
    lat: zone.lat,
    lng: zone.lng,
    hours: zone.hours || "10:00 AM - 01:00 PM (All days)",
    phone: zone.phone || "+31 20 555 0199",
  })));
});

// -------------------------------------------------------------
// Muffin AI Bakery Assistant Route
// -------------------------------------------------------------
app.post("/api/gemini/cake-assistant", (req, res) => {
  const { message = "", lang = "en" } = req.body;
  const lower = message.toLowerCase();
  const isNl = lang === "nl";
  const pickupLocations = (readDB().deliveryZones || []).filter(isLocationVisibleToCustomers).map((zone) => ({
    name: zone.outletName || `${zone.name} Bakery Outlet`,
    address: zone.address || zone.name,
    hours: zone.hours || "10:00 AM - 01:00 PM (All days)",
  }));
  const locationSummary = pickupLocations.length > 0
    ? pickupLocations.map((location) => `${location.name} (${location.address})`).join(", ")
    : (isNl ? "er zijn momenteel geen ophaallocaties beschikbaar" : "no pickup locations are currently available");
  const hoursSummary = pickupLocations.map((location) => `${location.name}: ${location.hours}`).join("; ");

  if (
    lower.includes("advance") ||
    lower.includes("book") ||
    lower.includes("boeken") ||
    lower.includes("vooraf") ||
    lower.includes("notice") ||
    lower.includes("tijd")
  ) {
    return res.json({
      text: isNl
        ? "📅 Bestelrichtlijnen: Kant-en-klare bento-taarten zijn klaar met 24 uur vooraf bestellen. Standaard maatwerk vereist minimaal 48 uur, en grote feesttaarten vereisen 14 dagen (2 weken)."
        : "📅 Advance Booking: Off-the-shelf Bento cakes require 24 hours advance order. Standard custom builds require at least 48 hours notice, and larger celebration cakes require 14 days (2 weeks)."
    });
  }

  if (
    lower.includes("hour") ||
    lower.includes("open") ||
    lower.includes("day") ||
    lower.includes("dag") ||
    lower.includes("opening") ||
    lower.includes("tijd")
  ) {
    return res.json({
      text: isNl
        ? "⏰ Openingstijden: Onze winkels zijn alle dagen geopend! Ophaaluren zijn van 10:00 tot 13:00 uur (maandag t/m zondag)."
        : "⏰ Opening Hours: We are open all days of the week! Store pickup window is 10:00 AM – 1:00 PM (Monday through Sunday)."
    });
  }

  if (
    lower.includes("deliver") ||
    lower.includes("pickup") ||
    lower.includes("where") ||
    lower.includes("location") ||
    lower.includes("bezorg") ||
    lower.includes("ophaal") ||
    lower.includes("filiaal") ||
    lower.includes("locatie")
  ) {
    return res.json({
      text: isNl
        ? `🏪 Afhalen in de winkel: Thuisbezorging is momenteel stopgezet. Beschikbare ophaallocaties: ${locationSummary}. ${hoursSummary}`
        : `🏪 Store Pickup: Home delivery is currently paused. Available pickup locations: ${locationSummary}. ${hoursSummary}`
    });
  }

  if (
    lower.includes("flavor") ||
    lower.includes("filling") ||
    lower.includes("frosting") ||
    lower.includes("smaak") ||
    lower.includes("vulling") ||
    lower.includes("glazuur")
  ) {
    return res.json({
      text: isNl
        ? "🍰 Smaken & Vullingen: Wij bieden Chocolate Sponge, Eggless Sponge en Vanilla Sponge. Vullingen: Chocolade, Vanille, Aardbeienjam, Mangoroom en Chocolade Ganache. Glazuur: Buttercream, Swiss Meringue, Slagroom en Ganache met regenbooghagel!"
        : "🍰 Flavors & Fillings: We bake Chocolate Sponge, Eggless Sponge, and Vanilla Sponge. Internal fillings include Chocolate, Vanilla, Strawberry Jam, Mango Cream, and Chocolate Ganache, topped with Swiss Meringue or Buttercream and Rainbow Sprinkles!"
    });
  }

  if (
    lower.includes("allergy") ||
    lower.includes("allerg") ||
    lower.includes("nut") ||
    lower.includes("gluten") ||
    lower.includes("egg") ||
    lower.includes("vegan") ||
    lower.includes("dieet")
  ) {
    return res.json({
      text: isNl
        ? "🌱 Dieetopties: We hebben eivrije (eggless), glutenvrije, zuivelvrije en suikervrije opties! Let op: onze bakkerij verwerkt ook noten en tarwe. Geef eventuele allergieën altijd door in uw bestelnotitie."
        : "🌱 Dietary Options: We bake delicious Eggless, Gluten-Free, Dairy-Free, and Sugar-Free cakes. Please always specify any allergies in your order notes!"
    });
  }

  // Friendly default
  return res.json({
    text: isNl
      ? `Namaste! 🙏🧁 Ik ben Muffin van Namaste Cake ('Baked with love'). Beschikbare ophaallocaties: ${locationSummary}. Bento-taarten vereisen 24 uur vooraf en maatwerk taarten vereisen 14 dagen. Waarmee kan ik u helpen?`
      : `Namaste! 🙏🧁 I'm Muffin from Namaste Cake ('Baked with love'). Available pickup locations: ${locationSummary}. Bento cakes require 24 hours advance notice, and custom cakes require 14 days. How can I help you?`
  });
});

// -------------------------------------------------------------
// Loyalty & Referral System Routes
// -------------------------------------------------------------

app.get("/api/loyalty/status", authenticate, (req, res) => {
  const user = (req as any).user;
  const db = readDB();
  const dbUser = db.users.find(u => u.id === user.id);
  const orderCount = dbUser?.orderCount || 0;
  
  let nextMilestoneOrder = 4;
  let milestoneReward = "10% OFF + Free Celebration Candles";
  if (orderCount >= 4 && orderCount < 7) {
    nextMilestoneOrder = 7;
    milestoneReward = "15% OFF + Free Cupcake Box";
  } else if (orderCount >= 7 && orderCount < 10) {
    nextMilestoneOrder = 10;
    milestoneReward = "25% OFF + Free 1lb Signature Cake";
  } else if (orderCount >= 10) {
    nextMilestoneOrder = orderCount + 3;
    milestoneReward = "VIP 20% OFF + Deluxe Gift Box";
  }

  const referralCode = dbUser?.referralCode || `REF-${(user.name.split(" ")[0] || "CAKE").toUpperCase()}${Math.floor(10 + Math.random() * 90)}`;
  if (dbUser && !dbUser.referralCode) {
    dbUser.referralCode = referralCode;
    writeDB(db);
  }

  res.json({
    orderCount,
    nextMilestoneOrder,
    ordersRemaining: Math.max(0, nextMilestoneOrder - orderCount),
    milestoneReward,
    referralCode,
    loyaltyPoints: dbUser?.loyaltyPoints || orderCount * 50
  });
});

app.post("/api/referral/claim", (req, res) => {
  const { referralCode } = req.body;
  if (!referralCode) {
    res.status(400).json({ error: "Referral code is required" });
    return;
  }

  const db = readDB();
  const referringUser = db.users.find(u => u.referralCode?.toUpperCase() === referralCode.trim().toUpperCase());
  
  if (!referringUser) {
    res.status(404).json({ error: "Invalid referral code. Code not found." });
    return;
  }

  res.json({
    success: true,
    discountPercent: 10,
    promoCode: "REF-CLAIM10",
    message: `Referral code verified from ${referringUser.name}! You get 10% OFF your order.`
  });
});

// -------------------------------------------------------------
// Custom Cake Builder Settings Routes
// -------------------------------------------------------------

app.get("/api/custom-options", (req, res) => {
  const db = readDB();
  res.json(db.customOptions);
});

app.put("/api/custom-options", authenticate, requireRole(["shopowner"]), (req, res) => {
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

  if (user.role === "shopowner") {
    res.json(db.orders);
  } else {
    // Customers only see their own orders
    const customerOrders = db.orders.filter((o) => o.customerId === user.id);
    res.json(customerOrders);
  }
});

app.post("/api/orders", writeRateLimiter, async (req, res) => {
  // Optional auth: Supports registered users OR guest checkout
  const authHeader = req.headers.authorization;
  let user: User | undefined = undefined;
  const db = readDB();

  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    const userId = db.sessions[token];
    if (userId) {
      user = db.users.find(u => u.id === userId);
    }
  }

  const {
    items,
    deliveryType,
    deliveryDateTime,
    deliveryTimeSlot,
    deliveryAddress,
    pickupOutlet,
    callbackRequested,
    promoCode,
    couponCode,
    notes,
    allergyInfo,
    isGuestOrder,
    guestName,
    guestEmail,
    guestPhone,
    addonGifts,
    checkoutRequestId,
    paymentMethod = "payment_link",
  } = req.body;

  if (
    checkoutRequestId !== undefined &&
    (typeof checkoutRequestId !== "string" || !/^[A-Za-z0-9_-]{16,128}$/.test(checkoutRequestId))
  ) {
    res.status(400).json({ error: "Invalid checkout request ID" });
    return;
  }

  if (checkoutRequestId) {
    const existingOrder = db.orders.find((order) => order.checkoutRequestId === checkoutRequestId);
    if (existingOrder) {
      res.status(200).json(existingOrder);
      return;
    }
  }

  if (paymentMethod !== "cash_on_delivery" && paymentMethod !== "payment_link") {
    res.status(400).json({ error: "Invalid payment method" });
    return;
  }

  if (!items || items.length === 0 || !deliveryType || !deliveryDateTime) {
    res.status(400).json({ error: "Items, delivery details, and date are required" });
    return;
  }

  if (
    deliveryType === "pickup" &&
    (!pickupOutlet || !(db.deliveryZones || []).some((zone) =>
      isLocationVisibleToCustomers(zone) &&
      (zone.outletName || `${zone.name} Bakery Outlet`) === pickupOutlet
    ))
  ) {
    res.status(400).json({ error: "Please select a currently available pickup location." });
    return;
  }

  // Validate guest order contact info if not logged in
  if (
    !user &&
    (!isGuestOrder ||
      typeof guestName !== "string" ||
      !guestName.trim() ||
      typeof guestPhone !== "string" ||
      !guestPhone.trim() ||
      typeof guestEmail !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail.trim()))
  ) {
    res.status(400).json({ error: "Guest name, phone number, and a valid email address are required for guest checkout." });
    return;
  }

  // Advance booking validation:
  // - Custom build cakes require 2 weeks (14 days) advance order
  // - Shelf bento cakes require 24 hours advance order
  const hasCustomCake = items.some((item: any) => item.isCustom);
  const deliveryDate = new Date(deliveryDateTime);
  const now = Date.now();
  const diffHours = (deliveryDate.getTime() - now) / (1000 * 60 * 60);

  if (hasCustomCake && diffHours < 14 * 24 - 1) { // 14 days with 1 hour grace
    res.status(400).json({
      error: "Custom Built Cakes require at least 14 days (2 weeks) advance notice. Please select a later date.",
    });
    return;
  } else if (!hasCustomCake && diffHours < 23) { // 24 hours with 1 hour grace
    res.status(400).json({
      error: "Off-the-shelf Bento cakes require at least 24 hours advance order. Please select a later date.",
    });
    return;
  }

  // Server-side double validation of promo coupon code
  const codeToVerify = (promoCode || couponCode || "").toString().trim().toUpperCase();
  let discountApplied = 0;
  if (codeToVerify) {
    if (codeToVerify === "REF-CLAIM10") {
      discountApplied = 10;
    } else {
      const coupon = db.coupons.find(c => c.code.toUpperCase() === codeToVerify && c.active);
      if (coupon) {
        discountApplied = coupon.discountPercent;
      }
    }
  }

  // Server-side price calculation from authoritative database records
  let subtotal = 0;
  const pricedItems: any[] = [];
  for (const item of items) {
    const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
    let unitPrice = 0;

    if (item.isCustom && item.customSpecs) {
      const specs = item.customSpecs;
      const baseFlavorPrice = db.customOptions.flavors.find((f) => f.name === specs.flavor)?.price ?? 25;
      const fillingPrice = db.customOptions.fillings.find((f) => f.name === specs.filling)?.price ?? 8;
      const frostingPrice = db.customOptions.frostings.find((f) => f.name === specs.frosting)?.price ?? 10;
      const tierObj = db.customOptions.tiers.find((t) => t.count === Number(specs.tiers)) ?? { multiplier: 1.0 };
      const theme = String(specs.colorTheme || "");
      const sizeMultiplier = theme.includes("(Large Size)") ? 1.5 : theme.includes("(Medium Size)") ? 1.25 : 1.0;
      const toppingsTotal = Array.isArray(specs.toppings)
        ? specs.toppings.reduce((sum: number, tName: string) => {
            const tItem = db.customOptions.toppings.find((t) => t.name === tName);
            return sum + (tItem?.price ?? 4);
          }, 0)
        : 0;
      unitPrice = Number((((baseFlavorPrice + fillingPrice + frostingPrice + toppingsTotal) * tierObj.multiplier) * sizeMultiplier).toFixed(2));
    } else {
      const product = db.products.find(
        (p) => p.id === item.id || (typeof item.id === "string" && item.id.startsWith(p.id + "-"))
      );
      if (!product) {
        res.status(400).json({ error: `Product not found for item: ${item.name || item.id}` });
        return;
      }
      unitPrice = product.price;
      const sizeStr = String(item.size || "");
      if (sizeStr.includes("8 inch")) unitPrice += 10;
      if (sizeStr.includes("10 inch")) unitPrice += 20;
      if (sizeStr.includes("serves 60-80")) unitPrice += 120;
      unitPrice = Number(unitPrice.toFixed(2));
    }

    subtotal += unitPrice * qty;
    pricedItems.push({ ...item, price: unitPrice, quantity: qty });
  }

  // Calculate add-on gifts total from authoritative database records
  let addonTotal = 0;
  const pricedAddons: any[] = [];
  if (addonGifts && Array.isArray(addonGifts)) {
    for (const gift of addonGifts) {
      const dbAddon = db.addons.find((a) => a.id === gift.id);
      if (!dbAddon) continue;
      const qty = Math.max(1, Math.floor(Number(gift.quantity) || 1));
      addonTotal += dbAddon.price * qty;
      pricedAddons.push({ ...dbAddon, quantity: qty });
    }
  }

  let totalPrice = subtotal + addonTotal;
  if (discountApplied > 0) {
    totalPrice = totalPrice * (1 - discountApplied / 100);
  }

  const deliverySurcharge = deliveryType === "delivery" ? 15 : 0;
  totalPrice = Number((totalPrice + deliverySurcharge).toFixed(2));

  const customerId = user ? user.id : ("guest_" + crypto.randomUUID().slice(0, 8));
  const customerName = user ? user.name : (guestName || "Guest Customer");
  const customerPhone = user ? (user.phone || req.body.customerPhone || "555-0100") : (guestPhone || "555-0100");
  const customerEmail = user ? user.email : (guestEmail || "").trim().toLowerCase();

  const hostedItems = await Promise.all(
    pricedItems.map(async (item: any) => {
      const updated = { ...item };
      if (updated.image) {
        updated.image = await uploadImageToCloudinary(updated.image, "orders");
      }
      if (updated.customSpecs?.referenceImage) {
        updated.customSpecs = {
          ...updated.customSpecs,
          referenceImage: await uploadImageToCloudinary(updated.customSpecs.referenceImage, "custom-cakes"),
        };
      }
      return updated;
    })
  );

  const newOrder: Order = {
    id: "ORD-" + Math.floor(1000 + Math.random() * 9000),
    checkoutRequestId,
    customerId,
    customerName,
    customerPhone,
    customerEmail,
    items: hostedItems,
    deliveryType,
    deliveryDateTime,
    deliveryTimeSlot: deliveryTimeSlot || "Standard Booking Slot",
    deliveryAddress,
    pickupOutlet,
    status: "Received",
    orderStepStatus: "Received",
    paymentMethod,
    totalPrice,
    promoCode: codeToVerify || undefined,
    discountApplied,
    createdAt: new Date().toISOString(),
    callbackRequested: callbackRequested || false,
    notes: notes || "",
    allergyInfo: allergyInfo || "",
    messages: [],
    isGuestOrder: !user,
    guestEmail: customerEmail,
    addonGifts: pricedAddons
  };

  // Increment user order count for loyalty tracking if logged in
  if (user) {
    const dbUser = db.users.find(u => u.id === user?.id);
    if (dbUser) {
      dbUser.orderCount = (dbUser.orderCount || 0) + 1;
      dbUser.loyaltyPoints = (dbUser.loyaltyPoints || 0) + 50;
    }
  }

  db.orders.push(newOrder);
  const emailIds = enqueueOrderPlacedEmails(db.emailDeliveries, newOrder, customerEmail);
  writeDB(db);
  for (const emailId of emailIds) {
    dispatchEmailById(emailId);
  }
  res.status(201).json(newOrder);
});

// Update order status (Shop Owner)
app.put("/api/orders/:id/status", authenticate, requireRole(["shopowner"]), (req, res) => {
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

  const wasReady = order.status === "Ready";
  const wasDelivered = order.status === "Delivered";
  order.status = status as OrderStatus;
  const customerEmail =
    order.customerEmail ||
    order.guestEmail ||
    db.users.find((user) => user.id === order.customerId)?.email ||
    "";
  const readyEmailId =
    status === "Ready" && !wasReady
      ? enqueueOrderReadyEmail(db.emailDeliveries, order, customerEmail)
      : null;
  const deliveredEmailId =
    status === "Delivered" && !wasDelivered
      ? enqueueOrderDeliveredEmail(db.emailDeliveries, order, customerEmail)
      : null;
  if (status === "Delivered" && !wasDelivered && !customerEmail) {
    console.warn(`[Email] Cannot notify customer for delivered order ${order.id}: no email address is available.`);
  }
  writeDB(db);
  dispatchEmailById(readyEmailId);
  dispatchEmailById(deliveredEmailId);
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
    sender: user.role === "shopowner" ? "shopowner" : "customer",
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

// Inventory Routes (Shop Owner only)
app.get("/api/inventory", authenticate, requireRole(["shopowner"]), (req, res) => {
  const db = readDB();
  res.json({
    inventory: db.inventory,
    restockRequests: db.restockRequests,
  });
});

app.post("/api/inventory/restock", authenticate, requireRole(["shopowner"]), (req, res) => {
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

app.put("/api/inventory/restock/:id", authenticate, requireRole(["shopowner"]), (req, res) => {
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
app.put("/api/inventory/:id", authenticate, requireRole(["shopowner"]), (req, res) => {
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

app.get("/api/coupons", authenticate, requireRole(["shopowner"]), (req, res) => {
  const db = readDB();
  res.json(db.coupons);
});

app.post("/api/coupons", authenticate, requireRole(["shopowner"]), (req, res) => {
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

app.put("/api/coupons/:id", authenticate, requireRole(["shopowner"]), (req, res) => {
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

const handleValidateCoupon = (req: any, res: any) => {
  const { code } = req.body;
  if (!code || typeof code !== "string" || !code.trim()) {
    res.status(400).json({ error: "Coupon code is required" });
    return;
  }
  const normalizedCode = code.trim().toUpperCase();
  const db = readDB();
  const coupon = db.coupons.find((c) => c.code.toUpperCase() === normalizedCode && c.active === true);
  if (!coupon) {
    res.status(404).json({ error: "Invalid or inactive promo code" });
    return;
  }
  res.json({ valid: true, discountPercent: coupon.discountPercent, code: coupon.code, id: coupon.id });
};

app.post("/api/coupons/validate", handleValidateCoupon);
app.post("/api/coupons/verify", handleValidateCoupon);

// -------------------------------------------------------------
// Homepage Content Management
// -------------------------------------------------------------

app.get("/api/homepage", (req, res) => {
  const db = readDB();
  res.json(db.homepageContent);
});

app.put("/api/homepage", authenticate, requireRole(["shopowner"]), async (req, res) => {
  const db = readDB();
  const oldHero = db.homepageContent.heroImage;
  const oldGalleryUrls = new Set((db.homepageContent.gallery || []).map((g: any) => g.url).filter(Boolean));
  const body = { ...req.body };
  if (body.heroImage) {
    body.heroImage = await uploadImageToCloudinary(body.heroImage, "homepage");
  }
  if (body.heroImage !== undefined && oldHero && body.heroImage !== oldHero) {
    await deleteImageFromCloudinary(oldHero);
  }
  if (Array.isArray(body.gallery)) {
    body.gallery = await Promise.all(
      body.gallery.map(async (g: any) => ({
        ...g,
        url: g.url ? await uploadImageToCloudinary(g.url, "homepage") : g.url,
      }))
    );
    const newGalleryUrls = new Set(body.gallery.map((g: any) => g.url).filter(Boolean));
    for (const oldUrl of oldGalleryUrls) {
      if (!newGalleryUrls.has(oldUrl)) {
        await deleteImageFromCloudinary(oldUrl);
      }
    }
  }
  db.homepageContent = {
    ...db.homepageContent,
    ...body,
  };
  writeDB(db);
  res.json(db.homepageContent);
});

// -------------------------------------------------------------
// User Management (Admin Dashboard)
// -------------------------------------------------------------

app.get("/api/admin/users", authenticate, requireRole(["shopowner"]), (req, res) => {
  const db = readDB();
  // Don't return password hashes
  const cleanUsers = db.users.map(({ passwordHash, ...u }) => u);
  res.json(cleanUsers);
});

// Add / edit staff account (now creates shopowner)
app.post("/api/admin/users/staff", authenticate, requireRole(["shopowner"]), (req, res) => {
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
    role: "shopowner" as const,
    passwordHash: hashPassword(password),
  };
  db.users.push(newStaff);
  writeDB(db);
  const { passwordHash, ...response } = newStaff;
  res.status(201).json(response);
});

app.delete("/api/admin/users/:id", authenticate, requireRole(["shopowner"]), (req, res) => {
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
// Delivery Zones API
// -------------------------------------------------------------

app.get("/api/delivery-zones", (req, res) => {
  const db = readDB();
  res.json({ zones: db.deliveryZones || [] });
});

app.put("/api/delivery-zones", authenticate, requireRole(["shopowner"]), (req, res) => {
  const { zones } = req.body;
  if (!Array.isArray(zones)) {
    res.status(400).json({ error: "An array of delivery zones is required" });
    return;
  }

  const validZones = zones.every((zone) =>
    zone &&
    typeof zone.name === "string" &&
    zone.name.trim().length > 0 &&
    zone.name.trim().length <= 100 &&
    typeof zone.outletName === "string" &&
    zone.outletName.trim().length > 0 &&
    zone.outletName.trim().length <= 150 &&
    typeof zone.address === "string" &&
    zone.address.trim().length > 0 &&
    zone.address.trim().length <= 250 &&
    typeof zone.hours === "string" &&
    zone.hours.trim().length > 0 &&
    zone.hours.trim().length <= 100 &&
    typeof zone.phone === "string" &&
    zone.phone.trim().length > 0 &&
    zone.phone.trim().length <= 50 &&
    (zone.visibleToCustomers === undefined || typeof zone.visibleToCustomers === "boolean") &&
    Number.isFinite(zone.lat) &&
    zone.lat >= -90 &&
    zone.lat <= 90 &&
    Number.isFinite(zone.lng) &&
    zone.lng >= -180 &&
    zone.lng <= 180 &&
    Number.isFinite(zone.radiusKm) &&
    zone.radiusKm > 0 &&
    zone.radiusKm <= 500 &&
    (zone.id === undefined || (typeof zone.id === "string" && zone.id.trim().length > 0 && zone.id.length <= 100))
  );
  if (!validZones) {
    res.status(400).json({ error: "Each location needs a name, outlet name, address, hours, phone, valid coordinates, and a service radius." });
    return;
  }

  const db = readDB();
  const ids = zones.map((zone: DeliveryZone) => zone.id).filter(Boolean);
  if (new Set(ids).size !== ids.length) {
    res.status(400).json({ error: "Each location must have a unique ID." });
    return;
  }
  db.deliveryZones = zones.map((zone: DeliveryZone) => ({
    ...zone,
    id: zone.id || `outlet_${crypto.randomUUID()}`,
    name: zone.name.trim(),
    outletName: zone.outletName!.trim(),
    address: zone.address!.trim(),
    hours: zone.hours!.trim(),
    phone: zone.phone!.trim(),
    visibleToCustomers: zone.visibleToCustomers ?? zone.name.trim().toLowerCase() === "amsterdam",
  }));
  writeDB(db);
  res.json({ zones: db.deliveryZones });
});

// -------------------------------------------------------------
// Geocode Proxy (Nominatim / OpenStreetMap)
// -------------------------------------------------------------

app.get("/api/geocode", async (req, res) => {
  const { address } = req.query;
  if (!address || typeof address !== "string") {
    res.status(400).json({ error: "Address is required" });
    return;
  }
  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1`;
    const response = await fetch(url, {
      headers: { "User-Agent": "NamasteCake/1.0 (contact@namastecake.nl)" },
    });
    const data = (await response.json()) as any[];
    if (!data || data.length === 0) {
      res.json({ lat: null, lng: null });
      return;
    }
    res.json({ lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon), display: data[0].display_name });
  } catch (err) {
    console.error("Geocode error:", err);
    res.json({ lat: null, lng: null });
  }
});

// -------------------------------------------------------------
// AI Smart Cake Assistant (Gemini) — Namaste Cake
// -------------------------------------------------------------

app.post("/api/gemini/cake-assistant", async (req, res) => {
  const { message, history, currentSelection } = req.body;
  if (!message) {
    res.status(400).json({ error: "Message is required" });
    return;
  }

  const promptContext = `You are "Priya", a warm, knowledgeable, and creative cake consultation AI assistant for Namaste Cake — a premium artisan bakery.
You speak both English and Dutch. Always match the language used by the customer.

Key facts about Namaste Cake:
- Storefront pickup is available at the locations listed at checkout; home delivery is paused.
- All bookings must be placed at least 2 WEEKS in advance
- We have allergy-friendly options: gluten-free, nut-free, dairy-free, and vegan cakes available
- Always ask customers about allergies before finalizing recommendations

Bakery options and pricing:
1. Shapes: Round, Square, Heart, Hexagon
2. Tiers:
   - 1 Tier: base price x 1.0 multiplier
   - 2 Tiers: base price x 1.8 multiplier
   - 3 Tiers: base price x 2.6 multiplier
3. Flavors: Rich Chocolate Fudge Sponge ($25), Madagascar Vanilla Bean Sponge ($20), Red Velvet Sponge ($25), Zesty Meyer Lemon Sponge ($22), Matcha Green Tea Sponge ($28), Gluten-Free Almond Vanilla ($30), Vegan Spiced Carrot & Walnut ($30)
4. Fillings: Fresh Raspberry Compote ($8), Salted Caramel Drizzle ($6), Dark Chocolate Ganache ($10), Meyer Lemon Curd ($8), Creamy Vanilla Bean Custard ($7), Whipped Coconut Vanilla Cream ($9)
5. Frosting: Swiss Meringue Buttercream ($10), Belgian Chocolate Buttercream ($12), Cream Cheese Frosting ($11), Smooth Rolled Fondant ($20), Coconut Dream Frosting ($12)
6. Premium Toppings: Fresh Organic Berries ($10), Edible 24K Gold Leaf ($25), Macarons ($12), Edible Pastel Flowers ($15), Rainbow Sprinkles ($5), Roasted Pistachios ($8)

Current custom configuration:
${JSON.stringify(currentSelection || {}, null, 2)}

Provide creative, warm, and descriptive responses. Use friendly paragraphs and occasional list items. Always:
- Ask about allergies when discussing cake design
- Mention the 2-week booking rule when order/delivery comes up
- Mention delivery cities when asked about delivery or location
Do NOT output long developer code.`;

  try {
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
      // Graceful fallback if no API key is set
      const responses = [
        "Namaste! 🙏 For a beautiful celebration, I recommend our Madagascar Vanilla Bean Sponge with Fresh Raspberry Compote and velvety Swiss Meringue Buttercream. Remember, all orders at Namaste Cake must be placed at least 2 weeks in advance! What occasion are we celebrating?",
        "Namaste! 🎂 A Heart-shaped cake dressed in Cream Cheese Frosting topped with fresh organic berries creates an elegant, rustic look. Storefront pickup locations are listed at checkout — would you like help with your order?",
        "Namaste! 🌱 For guests with dietary needs, our Gluten-Free Almond Vanilla sponge with Whipped Coconut Vanilla Cream is heavenly. Always let us know about any allergies when ordering! Shall we configure your allergy-friendly cake?",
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
      text: "Namaste! 🙏 I'm Priya, your Namaste Cake assistant! I had a slight hiccup, but I'm here to help. Current storefront pickup locations are listed at checkout, and custom cake orders require advance notice. How can I help you today?",
    });
  }
});

// Legacy staff user endpoint removed — roles consolidated to shopowner
app.post("/api/admin/users/staff", authenticate, requireRole(["shopowner"]), (req, res) => {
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
    role: "shopowner" as const,
    passwordHash: hashPassword(password),
  };
  db.users.push(newStaff);
  writeDB(db);
  const { passwordHash, ...response } = newStaff;
  res.status(201).json(response);
});

// -------------------------------------------------------------
// Admin Reports Route
// -------------------------------------------------------------

app.get("/api/admin/reports", authenticate, requireRole(["shopowner"]), (req, res) => {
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
// Direct Image Upload (Cloudinary — Authenticated)
// -------------------------------------------------------------
app.post("/api/upload", authenticate, writeRateLimiter, async (req, res) => {
  const { image, folder, oldUrl } = req.body || {};
  if (!image || typeof image !== "string") {
    return res.status(400).json({ error: "Image payload is required." });
  }
  const user = (req as any).user as User;
  const safeFolder = user.role === "shopowner" ? (folder || "uploads") : "custom-cakes";
  const url = await uploadImageToCloudinary(image, safeFolder);
  if (user.role === "shopowner" && oldUrl && typeof oldUrl === "string" && oldUrl !== url) {
    await deleteImageFromCloudinary(oldUrl);
  }
  res.json({ url, cloudinaryEnabled: isCloudinaryConfigured() });
});

app.delete("/api/upload", authenticate, requireRole(["shopowner"]), async (req, res) => {
  const { url } = req.body || {};
  if (!url || typeof url !== "string") {
    return res.status(400).json({ error: "Image URL is required." });
  }
  const deleted = await deleteImageFromCloudinary(url);
  res.json({ success: true, deleted });
});

// -------------------------------------------------------------
// Website Inquiries (Email to Shop + Photo Upload)
// -------------------------------------------------------------
app.post("/api/inquiries", writeRateLimiter, async (req, res) => {
  const { name, email, phone, message, photos } = req.body || {};

  if (!name || !email || !phone || !message) {
    return res.status(400).json({ error: "Name, email, phone number, and message are required." });
  }

  const rawPhotos = Array.isArray(photos) ? photos.slice(0, 4) : [];
  const uploadedPhotos = await uploadImagesToCloudinary(rawPhotos, "inquiries");

  const inquiry: Inquiry = {
    id: `INQ-${crypto.randomUUID()}`,
    name: String(name).trim(),
    email: String(email).trim(),
    phone: String(phone).trim(),
    message: String(message).trim(),
    photos: uploadedPhotos,
    createdAt: new Date().toISOString(),
    status: "new",
  };

  const db = readDB();
  if (!db.inquiries) {
    db.inquiries = [];
  }
  db.inquiries.unshift(inquiry);
  const inquiryEmailId = enqueueInquiryEmail(db.emailDeliveries, inquiry);
  writeDB(db);
  dispatchEmailById(inquiryEmailId);

  res.status(201).json({
    success: true,
    inquiryId: inquiry.id,
    message: "Inquiry sent to shop successfully.",
  });
});

app.get("/api/inquiries", authenticate, requireRole(["shopowner"]), (req, res) => {
  const db = readDB();
  res.json(db.inquiries || []);
});

app.put("/api/inquiries/:id", authenticate, requireRole(["shopowner"]), (req, res) => {
  const status = req.body?.status;
  if (status !== "new" && status !== "contacted") {
    res.status(400).json({ error: "Inquiry status must be new or contacted." });
    return;
  }

  const db = readDB();
  const inquiry = (db.inquiries || []).find((item) => item.id === req.params.id);
  if (!inquiry) {
    res.status(404).json({ error: "Inquiry not found." });
    return;
  }

  inquiry.status = status;
  writeDB(db);
  res.json(inquiry);
});

app.delete("/api/inquiries/:id", authenticate, requireRole(["shopowner"]), async (req, res) => {
  const db = readDB();
  const inquiry = (db.inquiries || []).find((item) => item.id === req.params.id);
  if (!inquiry) {
    res.status(404).json({ error: "Inquiry not found." });
    return;
  }

  db.inquiries = (db.inquiries || []).filter((item) => item.id !== req.params.id);
  writeDB(db);
  await Promise.all((inquiry.photos || []).map((photo) =>
    photo.includes("res.cloudinary.com") ? deleteImageFromCloudinary(photo) : Promise.resolve(false),
  ));
  res.json({ success: true });
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "namaste-cake-api" });
});

// -------------------------------------------------------------
// Vite and Static File Serving
// -------------------------------------------------------------

async function startServer() {
  await initDatabase(getInitialDatabase);
  startEmailRetryWorker();

  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode with Vite integration.");
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode.");
    const distPath = path.join(process.cwd(), "dist");
    const indexHtmlPath = path.join(distPath, "index.html");
    if (fs.existsSync(indexHtmlPath)) {
      app.use(express.static(distPath));
      app.get("*", (req, res) => {
        res.sendFile(indexHtmlPath);
      });
    } else {
      app.get("/", (_req, res) => {
        res.json({ status: "ok", service: "namaste-cake-api" });
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server successfully booted on port ${PORT}`);
  });
}

startServer();
