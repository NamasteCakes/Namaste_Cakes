export type UserRole = "customer" | "shopowner";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  addresses?: string[];
  wishlist?: string[]; // product IDs
  orderCount?: number;
  referralCode?: string;
  referredBy?: string;
  loyaltyPoints?: number;
}

export interface Review {
  id: string;
  customerName: string;
  rating: number;
  text: string;
  createdAt: string;
  approved: boolean;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string; // "Celebration", "Birthday", "Signature", "Vegan & Gluten-Free", "Cupcakes"
  flavors: string[];
  sizes: string[];
  allergens: string[];
  available: boolean;
  rating: number;
  reviews: Review[];
  isEggless?: boolean;
  isSugarless?: boolean;
  isExpress2Hour?: boolean;
  recipientTags?: string[];
  occasionTags?: string[];
  isAddonGift?: boolean;
}

export interface CustomCakeSpecs {
  shape: string;
  tiers: number;
  flavor: string;
  filling: string;
  frosting: string;
  colorTheme: string;
  toppings: string[];
  message: string;
  referenceImage?: string;
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  flavor?: string;
  size?: string;
  isCustom?: boolean;
  customSpecs?: CustomCakeSpecs;
}

export interface AddonGiftItem {
  id: string;
  name: string;
  name_nl?: string;
  price: number;
  quantity: number;
  image: string;
}

export type OrderStatus = "Received" | "Baking" | "Ready" | "Delivered" | "Completed" | "Cancelled";
export type OrderStepStatus = "Received" | "Baking" | "Decorating" | "Quality Check" | "Out for Delivery" | "Delivered";

export interface DeliveryZone {
  id?: string;
  name: string;
  lat: number;
  lng: number;
  radiusKm: number;
  outletName?: string;
  address?: string;
  hours?: string;
  phone?: string;
  visibleToCustomers?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: "customer" | "shopowner";
  senderName: string;
  text: string;
  createdAt: string;
}

export interface Order {
  id: string;
  checkoutRequestId?: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  items: OrderItem[];
  deliveryType: "delivery" | "pickup";
  deliveryDateTime: string;
  deliveryTimeSlot?: string;
  deliveryAddress?: string;
  pickupOutlet?: string;
  status: OrderStatus;
  orderStepStatus?: OrderStepStatus;
  paymentMethod?: "cash_on_delivery" | "payment_link";
  totalPrice: number;
  promoCode?: string;
  discountApplied?: number;
  createdAt: string;
  callbackRequested: boolean;
  notes?: string;
  allergyInfo?: string;
  messages?: ChatMessage[];
  isGuestOrder?: boolean;
  guestEmail?: string;
  addonGifts?: AddonGiftItem[];
}

export type EmailDeliveryStatus = "pending" | "sending" | "sent" | "failed";

export interface EmailDelivery {
  id: string;
  eventType: "registration-admin" | "order-customer" | "order-admin" | "ready-customer" | "delivered-customer" | "password-reset" | "inquiry-admin";
  recipient: string;
  recipientType: "admin" | "customer";
  subject: string;
  html: string;
  text: string;
  encryptedContent?: string;
  idempotencyKey: string;
  status: EmailDeliveryStatus;
  createdAt: string;
  attempts: number;
  nextAttemptAt: string;
  expiresAt?: string;
  resendEmailId?: string;
  lastError?: string;
}

export interface PasswordResetChallenge {
  id: string;
  userId: string;
  codeHash: string;
  createdAt: string;
  expiresAt: string;
  attempts: number;
  status: "active" | "used" | "invalidated" | "locked";
}

export interface CustomOption {
  name: string;
  price: number;
}

export interface CustomCakeOptions {
  shapes: string[];
  tiers: { count: number; multiplier: number }[];
  flavors: CustomOption[];
  fillings: CustomOption[];
  frostings: CustomOption[];
  toppings: CustomOption[];
}

export interface Testimonial {
  id: string;
  author: string;
  role: string;
  rating: number;
  text: string;
}

export interface HomepageContent {
  heroTitle: string;
  heroSubtitle: string;
  heroTagline: string;
  heroImage: string;
  aboutText: string;
  testimonials: Testimonial[];
  gallery: { id: string; url: string; caption: string }[];
}

export interface Coupon {
  id: string;
  code: string;
  discountPercent: number;
  active: boolean;
}

export interface InventoryItem {
  id: string;
  name: string;
  stockLevel: "Normal" | "Low" | "Out of Stock";
  quantity: number;
  unit: string;
  lastUpdated: string;
}

export interface RestockRequest {
  id: string;
  itemName: string;
  quantity: number;
  unit: string;
  status: "Pending" | "Completed";
  requestedBy: string;
  createdAt: string;
}

export interface FestivalEvent {
  id: string;
  title: string;
  date: string;
  type: "nepal" | "western";
  bannerText: string;
  code?: string;
  discountPercent?: number;
  image: string;
  active: boolean;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  photos: string[];
  createdAt: string;
  status?: "new" | "contacted";
}

