export type UserRole = "customer" | "staff" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  addresses?: string[];
  wishlist?: string[]; // product IDs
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
  category: string; // "Wedding", "Birthday", "Signature", "Vegan & Gluten-Free", "Cupcakes"
  flavors: string[];
  sizes: string[];
  allergens: string[];
  available: boolean;
  rating: number;
  reviews: Review[];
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

export type OrderStatus = "Received" | "Baking" | "Ready" | "Delivered" | "Completed" | "Cancelled";

export interface ChatMessage {
  id: string;
  sender: "customer" | "staff" | "admin";
  senderName: string;
  text: string;
  createdAt: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  deliveryType: "delivery" | "pickup";
  deliveryDateTime: string;
  deliveryAddress?: string;
  status: OrderStatus;
  totalPrice: number;
  promoCode?: string;
  discountApplied?: number;
  createdAt: string;
  callbackRequested: boolean;
  notes?: string;
  messages?: ChatMessage[];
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
