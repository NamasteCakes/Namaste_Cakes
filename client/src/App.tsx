import React, { useState, useEffect } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Homepage from "./components/Homepage";
import ProductCatalog from "./components/ProductCatalog";
import CustomCakeBuilder from "./components/CustomCakeBuilder";
import CustomerDashboard from "./components/CustomerDashboard";
import ShopOwnerDashboard from "./components/ShopOwnerDashboard";
import AdminDashboard from "./components/AdminDashboard";
import AuthModal from "./components/AuthModal";
import AiCakeAssistant from "./components/AiCakeAssistant";
import AllergyBanner from "./components/AllergyBanner";
import DeliveryMap from "./components/DeliveryMap";

import { DualFestivalBanner } from "./components/DualFestivalBanner";
import { LoyaltyReferralBanner } from "./components/LoyaltyReferralBanner";
import { AddonGiftsSelector } from "./components/AddonGiftsSelector";
import { MultiFilterCatalog, FilterState } from "./components/MultiFilterCatalog";
import { StepCakeBuilder } from "./components/StepCakeBuilder";
import { DemoWhatsAppOrderModal } from "./components/DemoWhatsAppOrderModal";
import { VisualOrderTracker } from "./components/VisualOrderTracker";
import { MobileBottomNav } from "./components/MobileBottomNav";
import { StorePickupMap, PickupOutlet } from "./components/StorePickupMap";

import { Product, CustomCakeOptions, HomepageContent, User, Coupon, FestivalEvent, AddonGiftItem, CustomCakeSpecs } from "./types";
import { DEFAULT_FESTIVALS, DEFAULT_ADDONS } from "./data";
import { ShoppingBag, X, Calendar, Clock, Trash2, Tag, Check, AlertTriangle, MessageSquare, MapPin, Sparkles, UserCheck } from "lucide-react";
import { useLanguage } from "./context/LanguageContext";

export default function App() {
  const { t } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  
  // Tabs & Navigation State
  const [currentTab, setCurrentTab] = useState<string>("home");
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isDemoWhatsAppOpen, setIsDemoWhatsAppOpen] = useState(false);

  // Core Store Config & Product State
  const [products, setProducts] = useState<Product[]>([]);
  const [customOptions, setCustomOptions] = useState<CustomCakeOptions | null>(null);
  const [homepageContent, setHomepageContent] = useState<HomepageContent | null>(null);
  const [festivals, setFestivals] = useState<FestivalEvent[]>(DEFAULT_FESTIVALS);
  const [addons, setAddons] = useState<AddonGiftItem[]>(DEFAULT_ADDONS);
  const [selectedAddons, setSelectedAddons] = useState<AddonGiftItem[]>([]);
  const [pickupOutlets, setPickupOutlets] = useState<PickupOutlet[]>([]);
  const [selectedOutlet, setSelectedOutlet] = useState<PickupOutlet | null>(null);
  const [loyaltyStatus, setLoyaltyStatus] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // Cart & Checkout states
  const [cart, setCart] = useState<any[]>(() => {
    const local = localStorage.getItem("sweet_delight_cart");
    return local ? JSON.parse(local) : [];
  });
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");

  // Delivery Checkout fields
  const [deliveryType, setDeliveryType] = useState<"pickup" | "delivery">("pickup");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [isDeliveryAddressValid, setIsDeliveryAddressValid] = useState<boolean | null>(null);
  const [deliveryDateTime, setDeliveryDateTime] = useState("");
  const [deliveryTimeSlot, setDeliveryTimeSlot] = useState("10:00 AM - 01:00 PM");
  const [checkoutNotes, setCheckoutNotes] = useState("");
  const [allergyInfo, setAllergyInfo] = useState("");
  const [checkoutError, setCheckoutError] = useState("");
  const [checkoutSuccessOrder, setCheckoutSuccessOrder] = useState<any | null>(null);

  // Guest Checkout fields
  const [isGuestOrder, setIsGuestOrder] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");

  // Multi-Facet Catalog Filters
  const [filterState, setFilterState] = useState<FilterState>({
    category: "All",
    isEggless: false,
    isSugarless: false,
    isExpress2Hour: false,
    recipient: "All",
    occasion: "All",
    maxPrice: 300,
    searchQuery: "",
  });

  // Compute 14-day minimum booking date
  const minBookingDate = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().slice(0, 16);
  })();

  // Fetch initial store details
  const fetchStoreDetails = async () => {
    try {
      const prodRes = await fetch("/api/products");
      const prodData = await prodRes.json();
      setProducts(prodData);

      const custRes = await fetch("/api/custom-options");
      const custData = await custRes.json();
      setCustomOptions(custData);

      const homeRes = await fetch("/api/homepage");
      const homeData = await homeRes.json();
      setHomepageContent(homeData);

      const festRes = await fetch("/api/festivals");
      if (festRes.ok) {
        const festData = await festRes.json();
        setFestivals(festData);
      }

      const addonRes = await fetch("/api/addons");
      if (addonRes.ok) {
        const addonData = await addonRes.json();
        setAddons(addonData);
      }

      const outletRes = await fetch("/api/pickup-outlets");
      if (outletRes.ok) {
        const outletData = await outletRes.json();
        setPickupOutlets(outletData);
        if (outletData.length > 0) setSelectedOutlet(outletData[0]);
      }
    } catch (err) {
      console.error("Error loading store configurations:", err);
    } finally {
      setLoading(false);
    }
  };

  // Check auth session & loyalty status on load
  const verifySession = async () => {
    const savedToken = localStorage.getItem("sweet_delight_token");
    if (!savedToken) return;

    try {
      const res = await fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${savedToken}` },
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        setToken(savedToken);
        fetchLoyaltyStatus(savedToken);
      } else {
        localStorage.removeItem("sweet_delight_token");
      }
    } catch (err) {
      console.error("Session verification failed:", err);
    }
  };

  const fetchLoyaltyStatus = async (authToken: string) => {
    try {
      const res = await fetch("/api/loyalty/status", {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        setLoyaltyStatus(data);
      }
    } catch (err) {
      console.error("Loyalty status fetch failed:", err);
    }
  };

  useEffect(() => {
    verifySession();
    fetchStoreDetails();
  }, []);

  useEffect(() => {
    localStorage.setItem("sweet_delight_cart", JSON.stringify(cart));
  }, [cart]);

  const handleAuthSuccess = (newToken: string, authenticatedUser: User) => {
    localStorage.setItem("sweet_delight_token", newToken);
    setToken(newToken);
    setUser(authenticatedUser);
    setIsAuthOpen(false);
    fetchLoyaltyStatus(newToken);

    if (authenticatedUser.role === "shopowner") {
      setCurrentTab("shop-dashboard");
    } else {
      setCurrentTab("dashboard");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("sweet_delight_token");
    setToken(null);
    setUser(null);
    setLoyaltyStatus(null);
    setCurrentTab("home");
  };

  const handleToggleWishlist = async (productId: string) => {
    const savedToken = localStorage.getItem("sweet_delight_token") || token;
    if (!user || !savedToken) {
      setIsAuthOpen(true);
      return;
    }
    const isWishlisted = user.wishlist?.includes(productId);
    const method = isWishlisted ? "DELETE" : "POST";
    const url = isWishlisted ? `/api/wishlist/${productId}` : "/api/wishlist";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${savedToken}`,
        },
        body: isWishlisted ? undefined : JSON.stringify({ productId }),
      });
      const data = await res.json();
      if (res.ok) setUser(data);
    } catch (err) {
      console.error("Error updating wishlist:", err);
    }
  };

  const handleAddToCart = (item: any) => {
    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (p) => p.id === item.id && p.flavor === item.flavor && p.size === item.size
      );

      if (existingIdx > -1 && !item.isCustom) {
        const updated = [...prev];
        updated[existingIdx].quantity += item.quantity;
        return updated;
      }
      return [...prev, item];
    });
  };

  const handleCustomCakeCreated = (specs: CustomCakeSpecs, price: number) => {
    const customItem = {
      id: "custom-" + Date.now(),
      name: `Custom ${specs.shape} Cake (${specs.tiers} Tiers)`,
      price,
      quantity: 1,
      image: specs.referenceImage || "https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=600&q=80",
      isCustom: true,
      customSpecs: specs,
    };
    handleAddToCart(customItem);
    setIsCartOpen(true);
  };

  const handleToggleAddon = (addon: AddonGiftItem) => {
    if (selectedAddons.some((a) => a.id === addon.id)) {
      setSelectedAddons(selectedAddons.filter((a) => a.id !== addon.id));
    } else {
      setSelectedAddons([...selectedAddons, addon]);
    }
  };

  const handleRemoveFromCart = (index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateQuantity = (index: number, change: number) => {
    setCart((prev) => {
      const updated = [...prev];
      const newQty = updated[index].quantity + change;
      if (newQty <= 0) return prev.filter((_, i) => i !== index);
      updated[index].quantity = newQty;
      return updated;
    });
  };

  // Claim Referral Code
  const handleClaimReferral = async (referralCode: string): Promise<boolean> => {
    try {
      const res = await fetch("/api/referral/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ referralCode }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAppliedCoupon({
          id: "ref_coupon",
          code: data.promoCode,
          discountPercent: data.discountPercent,
          active: true,
        });
        setCouponSuccess(data.message);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  // Subtotal & Cart Price Computations
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const addonsTotal = selectedAddons.reduce((sum, item) => sum + item.price * (item.quantity || 1), 0);
  const discountAmount = appliedCoupon ? ((cartSubtotal + addonsTotal) * appliedCoupon.discountPercent) / 100 : 0;
  const deliverySurcharge = deliveryType === "delivery" ? 15 : 0;
  const cartTotal = Math.max(0, cartSubtotal + addonsTotal - discountAmount + deliverySurcharge);

  // Apply Coupon Code
  const handleVerifyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError("");
    setCouponSuccess("");
    if (!couponCode.trim()) return;

    if (couponCode.trim().toUpperCase() === "REF-CLAIM10") {
      setAppliedCoupon({ id: "c_ref", code: "REF-CLAIM10", discountPercent: 10, active: true });
      setCouponSuccess("10% Referral Discount Applied!");
      return;
    }

    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode.trim().toUpperCase() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid or inactive promo code");

      const validatedCoupon = {
        id: data.id || "c_" + Date.now(),
        code: data.code || couponCode.trim().toUpperCase(),
        discountPercent: data.discountPercent,
        active: true,
      };

      setAppliedCoupon(validatedCoupon);
      setCouponSuccess(`- ${data.discountPercent}% off applied (${validatedCoupon.code})`);
    } catch (err: any) {
      setCouponError(err.message);
      setAppliedCoupon(null);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponSuccess("");
    setCouponError("");
  };

  // Filtered Products Calculation
  const filteredProducts = products.filter((p) => {
    if (filterState.category !== "All" && p.category !== filterState.category) return false;
    if (filterState.isEggless && !p.isEggless) return false;
    if (filterState.isSugarless && !p.isSugarless) return false;
    if (filterState.isExpress2Hour && !p.isExpress2Hour) return false;
    if (filterState.recipient !== "All" && (!p.recipientTags || !p.recipientTags.includes(filterState.recipient))) return false;
    if (filterState.occasion !== "All" && (!p.occasionTags || !p.occasionTags.includes(filterState.occasion))) return false;
    if (filterState.searchQuery) {
      const q = filterState.searchQuery.toLowerCase();
      const matchName = p.name.toLowerCase().includes(q);
      const matchDesc = p.description.toLowerCase().includes(q);
      const matchFlavor = p.flavors.some((f) => f.toLowerCase().includes(q));
      if (!matchName && !matchDesc && !matchFlavor) return false;
    }
    return true;
  });

  // Execute Order Checkout
  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError("");
    setCheckoutSuccessOrder(null);

    if (cart.length === 0) {
      setCheckoutError("Your shopping cart is currently empty.");
      return;
    }

    if (!user && isGuestOrder && (!guestName.trim() || !guestPhone.trim())) {
      setCheckoutError("Please provide Guest Name and Phone number to proceed.");
      return;
    }

    if (!user && !isGuestOrder) {
      setIsAuthOpen(true);
      setCheckoutError("Please Sign In or toggle Guest Checkout below.");
      return;
    }

    if (!deliveryDateTime) {
      setCheckoutError("Please specify a date & time for delivery or shop pickup.");
      return;
    }

    if (deliveryType === "delivery" && !deliveryAddress.trim()) {
      setCheckoutError("Please specify a valid delivery address.");
      return;
    }

    const payload = {
      items: cart.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        size: item.size || "Standard",
        flavor: item.flavor || "Standard",
        isCustom: !!item.isCustom,
        customSpecs: item.customSpecs || null,
      })),
      addonGifts: selectedAddons,
      deliveryType,
      deliveryDateTime,
      deliveryTimeSlot,
      deliveryAddress: deliveryType === "delivery" ? deliveryAddress : null,
      pickupOutlet: deliveryType === "pickup" ? selectedOutlet?.name : null,
      notes: checkoutNotes,
      allergyInfo,
      promoCode: appliedCoupon ? appliedCoupon.code : null,
      couponCode: appliedCoupon ? appliedCoupon.code : null,
      callbackRequested: cart.some((it) => it.callbackRequested),
      isGuestOrder: !user,
      guestName: user ? user.name : guestName,
      guestEmail: user ? user.email : guestEmail,
      guestPhone: user ? (user.phone || "555-0100") : guestPhone,
    };

    try {
      const headers: any = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/orders", {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Order creation failed");

      setCheckoutSuccessOrder(data);
      setCart([]);
      setSelectedAddons([]);
      setAppliedCoupon(null);
      setCouponCode("");
      setCheckoutNotes("");
      setDeliveryAddress("");
      setDeliveryDateTime("");

      if (token) fetchLoyaltyStatus(token);

      setTimeout(() => {
        setIsCartOpen(false);
        setCheckoutSuccessOrder(null);
        if (user) setCurrentTab("dashboard");
      }, 5000);
    } catch (err: any) {
      setCheckoutError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-amber-50/30 flex flex-col font-sans pb-16 md:pb-0">
      {/* Allergy Alert Banner */}
      <AllergyBanner />

      {/* BRAND NAVIGATION HEADER */}
      <Header
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        cartItemCount={cart.reduce((s, it) => s + it.quantity, 0)}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* MAIN APPLICATION VIEWS */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-4">
            <span className="text-4xl animate-bounce">🎂</span>
            <p className="text-sm font-serif font-semibold text-amber-950">{t("hero_loading")}</p>
          </div>
        ) : (
          <>
            {/* Dual Festival Celebration Banner (BS + AD) */}
            {(currentTab === "home" || currentTab === "browse") && (
              <DualFestivalBanner
                festivals={festivals}
                onApplyCoupon={(code) => {
                  setCouponCode(code);
                  setAppliedCoupon({ id: "c_fest", code, discountPercent: 15, active: true });
                }}
                onFilterOccasion={(occ) => setFilterState((prev) => ({ ...prev, occasion: occ }))}
              />
            )}

            {/* Loyalty & Referral Rewards Banner */}
            {(currentTab === "home" || currentTab === "dashboard") && (
              <LoyaltyReferralBanner
                user={user}
                loyaltyStatus={loyaltyStatus}
                onClaimReferral={handleClaimReferral}
              />
            )}

            {/* HOMEPAGE VIEW */}
            {currentTab === "home" && homepageContent && (
              <>
                <Homepage
                  homepageContent={homepageContent}
                  products={filteredProducts}
                  onNavigateToBuilder={() => setCurrentTab("customizer")}
                  onNavigateToBrowse={() => setCurrentTab("browse")}
                />
                <MultiFilterCatalog
                  categories={["All", "Wedding", "Birthday", "Signature", "Vegan & Gluten-Free", "Cupcakes"]}
                  filterState={filterState}
                  onFilterChange={(newF) => setFilterState((prev) => ({ ...prev, ...newF }))}
                  onResetFilters={() =>
                    setFilterState({
                      category: "All",
                      isEggless: false,
                      isSugarless: false,
                      isExpress2Hour: false,
                      recipient: "All",
                      occasion: "All",
                      maxPrice: 300,
                      searchQuery: "",
                    })
                  }
                />
              </>
            )}

            {/* PRODUCT CATALOG VIEW */}
            {currentTab === "browse" && (
              <>
                <MultiFilterCatalog
                  categories={["All", "Wedding", "Birthday", "Signature", "Vegan & Gluten-Free", "Cupcakes"]}
                  filterState={filterState}
                  onFilterChange={(newF) => setFilterState((prev) => ({ ...prev, ...newF }))}
                  onResetFilters={() =>
                    setFilterState({
                      category: "All",
                      isEggless: false,
                      isSugarless: false,
                      isExpress2Hour: false,
                      recipient: "All",
                      occasion: "All",
                      maxPrice: 300,
                      searchQuery: "",
                    })
                  }
                />
                <ProductCatalog
                  products={filteredProducts}
                  user={user}
                  onAddToCart={handleAddToCart}
                  onRefreshProducts={fetchStoreDetails}
                  onToggleWishlist={handleToggleWishlist}
                />
              </>
            )}

            {/* UPCAKE APP DESIGNER BUILDER */}
            {currentTab === "customizer" && customOptions && (
              <StepCakeBuilder
                customOptions={customOptions}
                onAddToCart={handleCustomCakeCreated}
              />
            )}

            {/* CUSTOMER DASHBOARD */}
            {currentTab === "dashboard" && user && (
              <>
                <CustomerDashboard
                  user={user}
                  products={products}
                  onRefreshOrders={fetchStoreDetails}
                  onLogout={handleLogout}
                  onToggleWishlist={handleToggleWishlist}
                  onAddToCart={handleAddToCart}
                />
              </>
            )}

            {/* SHOP OWNER DASHBOARD */}
            {currentTab === "shop-dashboard" && user && user.role === "shopowner" && customOptions && homepageContent && (
              <ShopOwnerDashboard
                products={products}
                onRefreshProducts={fetchStoreDetails}
                onOpenAdvanced={() => setCurrentTab("admin-dashboard")}
              />
            )}

            {/* ADMIN ADVANCED DASHBOARD */}
            {currentTab === "admin-dashboard" && user && user.role === "shopowner" && customOptions && homepageContent && (
              <AdminDashboard
                products={products}
                onRefreshProducts={fetchStoreDetails}
                customOptions={customOptions}
                onRefreshCustomOptions={fetchStoreDetails}
                homepageContent={homepageContent}
                onRefreshHomepage={fetchStoreDetails}
              />
            )}
          </>
        )}
      </main>

      {/* AI CAKE ASSISTANT */}
      <AiCakeAssistant currentSelection={cart.find((it) => it.isCustom)?.customSpecs} />

      {/* PWA MOBILE BOTTOM NAV BAR */}
      <MobileBottomNav
        activeTab={currentTab}
        onSelectTab={setCurrentTab}
        cartCount={cart.reduce((s, it) => s + it.quantity, 0)}
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* FOOTER */}
      <Footer />

      {/* AUTH MODAL */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      {/* DEMO WHATSAPP ORDER MODAL */}
      <DemoWhatsAppOrderModal
        isOpen={isDemoWhatsAppOpen}
        onClose={() => setIsDemoWhatsAppOpen(false)}
        cartItems={cart}
        selectedAddons={selectedAddons}
        deliveryType={deliveryType}
        deliveryDateTime={deliveryDateTime}
        deliveryAddress={deliveryAddress}
        pickupOutlet={selectedOutlet?.name}
        totalPrice={cartTotal}
        customerName={user ? user.name : (guestName || "Guest Customer")}
        customerPhone={user ? (user.phone || "555-0100") : (guestPhone || "+31 6 12345678")}
        notes={checkoutNotes}
      />

      {/* SHOPPING CART & CHECKOUT DRAWER */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-lg h-full bg-amber-50 shadow-2xl border-l border-amber-100 flex flex-col overflow-hidden animate-in slide-in-from-right duration-250">
            {/* Header */}
            <div className="p-5 border-b border-amber-100 bg-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <ShoppingBag size={20} className="text-pink-600" />
                <h3 className="font-serif font-bold text-lg text-amber-950">Your Shopping Cart</h3>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-1.5 hover:bg-amber-100 text-amber-900 rounded-full transition-colors"
                title="Close Cart"
              >
                <X size={20} />
              </button>
            </div>

            {/* Cart Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {checkoutSuccessOrder ? (
                <div className="text-center py-10 space-y-4">
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <Check size={32} />
                  </div>
                  <h4 className="font-serif font-bold text-xl text-emerald-950">Order Placed Successfully!</h4>
                  <p className="text-xs text-amber-900/80 max-w-xs mx-auto">
                    Your order reference is <strong>#{checkoutSuccessOrder.id}</strong>. We are preparing your artisanal bakes!
                  </p>

                  <VisualOrderTracker
                    orderId={checkoutSuccessOrder.id}
                    currentStep="Received"
                    deliveryDateTime={checkoutSuccessOrder.deliveryDateTime}
                  />
                </div>
              ) : cart.length === 0 ? (
                <div className="text-center py-16 space-y-4">
                  <span className="text-5xl">🧁</span>
                  <p className="font-serif font-medium text-amber-950">Your cart is currently empty.</p>
                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      setCurrentTab("browse");
                    }}
                    className="px-5 py-2.5 bg-amber-800 hover:bg-amber-900 text-white rounded-xl text-xs font-bold transition-all shadow-md"
                  >
                    Browse Our Cakes
                  </button>
                </div>
              ) : (
                <>
                  {/* Cart Items List */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wider">Cart Items</h4>
                    {cart.map((item, index) => (
                      <div key={index} className="bg-white p-3.5 rounded-xl border border-amber-100 flex gap-3 shadow-xs">
                        <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-lg shrink-0" />
                        <div className="flex-1 min-w-0">
                          <h5 className="font-serif font-bold text-sm text-amber-950 truncate">{item.name}</h5>
                          {item.flavor && <p className="text-[11px] text-amber-900/70">Flavor: {item.flavor}</p>}
                          {item.size && <p className="text-[11px] text-amber-900/70">Size: {item.size}</p>}
                          <div className="flex items-center justify-between mt-2">
                            <span className="font-bold text-amber-800 text-xs">€{(item.price * item.quantity).toFixed(2)}</span>
                            <div className="flex items-center border border-amber-200 rounded-lg overflow-hidden bg-amber-50">
                              <button onClick={() => handleUpdateQuantity(index, -1)} className="px-2 py-0.5 text-amber-900 hover:bg-amber-200 text-xs font-bold">-</button>
                              <span className="px-2 text-xs font-bold text-amber-950">{item.quantity}</span>
                              <button onClick={() => handleUpdateQuantity(index, 1)} className="px-2 py-0.5 text-amber-900 hover:bg-amber-200 text-xs font-bold">+</button>
                            </div>
                          </div>
                        </div>
                        <button onClick={() => handleRemoveFromCart(index)} className="text-amber-400 hover:text-rose-600 p-1 self-start">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Addon Celebration Gifts Selector */}
                  <AddonGiftsSelector
                    addons={addons}
                    selectedAddons={selectedAddons}
                    onToggleAddon={handleToggleAddon}
                  />

                  {/* Promo Coupon Form */}
                  <div className="bg-white p-4 rounded-xl border border-amber-100 space-y-2">
                    <label className="text-xs font-bold text-amber-900 flex items-center gap-1">
                      <Tag size={14} className="text-amber-600" /> Apply Promo Code / Referral Code
                    </label>
                    <form onSubmit={handleVerifyCoupon} className="flex gap-2">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        placeholder="ENTER CODE (e.g. WELCOME10)"
                        className="flex-1 text-xs px-3 py-2 border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-amber-50/50 uppercase"
                      />
                      <button type="submit" className="px-4 py-2 bg-amber-800 hover:bg-amber-900 text-white rounded-lg text-xs font-bold transition">Apply</button>
                    </form>
                    {couponSuccess && <p className="text-xs text-emerald-600 font-medium flex items-center gap-1"><Check size={14} /> {couponSuccess}</p>}
                    {couponError && <p className="text-xs text-rose-600 font-medium">{couponError}</p>}
                  </div>

                  {/* Guest Checkout Toggle (if unauthenticated) */}
                  {!user && (
                    <div className="bg-amber-100/60 border border-amber-200 rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <UserCheck className="w-4 h-4 text-amber-800" />
                          <span className="font-bold text-xs text-amber-950">Order without Login (Guest Checkout)</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsGuestOrder(!isGuestOrder)}
                          className={`w-10 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                            isGuestOrder ? "bg-amber-700 justify-end" : "bg-gray-300 justify-start"
                          }`}
                        >
                          <div className="w-4 h-4 rounded-full bg-white shadow-sm" />
                        </button>
                      </div>

                      {isGuestOrder && (
                        <div className="space-y-2 pt-2 border-t border-amber-200">
                          <input
                            type="text"
                            placeholder="Full Name *"
                            value={guestName}
                            onChange={(e) => setGuestName(e.target.value)}
                            className="w-full text-xs px-3 py-2 border border-amber-300 rounded-lg bg-white"
                          />
                          <input
                            type="tel"
                            placeholder="Phone Number *"
                            value={guestPhone}
                            onChange={(e) => setGuestPhone(e.target.value)}
                            className="w-full text-xs px-3 py-2 border border-amber-300 rounded-lg bg-white"
                          />
                          <input
                            type="email"
                            placeholder="Email Address (for order confirmation)"
                            value={guestEmail}
                            onChange={(e) => setGuestEmail(e.target.value)}
                            className="w-full text-xs px-3 py-2 border border-amber-300 rounded-lg bg-white"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Delivery / Store Pickup Configuration */}
                  <div className="bg-white p-4 rounded-xl border border-amber-100 space-y-4">
                    <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wider">Fulfillment Options</h4>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setDeliveryType("pickup")}
                        className={`p-2.5 rounded-lg text-xs font-bold border transition ${
                          deliveryType === "pickup" ? "bg-amber-800 text-white border-amber-800" : "bg-amber-50 text-amber-900 border-amber-200"
                        }`}
                      >
                        🏪 Store Pickup (Free)
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeliveryType("delivery")}
                        className={`p-2.5 rounded-lg text-xs font-bold border transition ${
                          deliveryType === "delivery" ? "bg-amber-800 text-white border-amber-800" : "bg-amber-50 text-amber-900 border-amber-200"
                        }`}
                      >
                        🚚 Local Delivery (€15)
                      </button>
                    </div>

                    {deliveryType === "pickup" ? (
                      <StorePickupMap
                        outlets={pickupOutlets}
                        selectedOutletId={selectedOutlet?.id}
                        onSelectOutlet={(out) => setSelectedOutlet(out)}
                      />
                    ) : (
                      <>
                        <div>
                          <label className="text-xs font-bold text-amber-900 block mb-1">Delivery Address *</label>
                          <input
                            type="text"
                            value={deliveryAddress}
                            onChange={(e) => setDeliveryAddress(e.target.value)}
                            placeholder="Street, House Number, City, Postal Code"
                            className="w-full text-xs px-3 py-2 border border-amber-200 rounded-lg bg-amber-50/50"
                          />
                        </div>
                        <DeliveryMap 
                          address={deliveryAddress} 
                          onAddressChange={setDeliveryAddress} 
                          onValidityChange={setIsDeliveryAddressValid} 
                        />
                      </>
                    )}

                    {/* Booking Date & Time Slot */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-bold text-amber-900 block mb-1">Date & Time *</label>
                        <input
                          type="datetime-local"
                          min={minBookingDate}
                          value={deliveryDateTime}
                          onChange={(e) => setDeliveryDateTime(e.target.value)}
                          className="w-full text-xs px-3 py-2 border border-amber-200 rounded-lg bg-amber-50/50"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-amber-900 block mb-1">Delivery Time Slot</label>
                        <select
                          value={deliveryTimeSlot}
                          onChange={(e) => setDeliveryTimeSlot(e.target.value)}
                          className="w-full text-xs px-3 py-2 border border-amber-200 rounded-lg bg-amber-50/50 font-medium"
                        >
                          <option value="10:00 AM - 01:00 PM">10:00 AM - 01:00 PM</option>
                          <option value="02:00 PM - 05:00 PM">02:00 PM - 05:00 PM</option>
                          <option value="06:00 PM - 09:00 PM">06:00 PM - 09:00 PM</option>
                          <option value="2-Hour Express (Priority)">2-Hour Express (Priority)</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-amber-900 block mb-1">Allergy / Special Dietary Notes</label>
                      <input
                        type="text"
                        value={allergyInfo}
                        onChange={(e) => setAllergyInfo(e.target.value)}
                        placeholder="e.g. Nut allergy, Eggless request..."
                        className="w-full text-xs px-3 py-2 border border-amber-200 rounded-lg bg-amber-50/50"
                      />
                    </div>
                  </div>

                  {/* Summary & Submit Controls */}
                  <div className="pt-4 border-t border-amber-100 space-y-3">
                    <div className="space-y-1.5 text-xs text-amber-900">
                      <div className="flex justify-between"><span>Items Subtotal:</span><span>€{cartSubtotal.toFixed(2)}</span></div>
                      {selectedAddons.length > 0 && <div className="flex justify-between text-amber-800 font-medium"><span>Celebration Add-ons:</span><span>+€{addonsTotal.toFixed(2)}</span></div>}
                      {appliedCoupon && <div className="flex justify-between text-emerald-600 font-bold"><span>Discount ({appliedCoupon.discountPercent}%):</span><span>-€{discountAmount.toFixed(2)}</span></div>}
                      {deliveryType === "delivery" && <div className="flex justify-between"><span>Delivery Fee:</span><span>€15.00</span></div>}
                      <div className="flex justify-between text-base font-bold text-amber-950 pt-2 border-t border-amber-200"><span>Grand Total:</span><span>€{cartTotal.toFixed(2)}</span></div>
                    </div>

                    {checkoutError && <p className="text-xs text-rose-600 font-medium text-center">{checkoutError}</p>}

                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => setIsDemoWhatsAppOpen(true)}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 shadow transition"
                      >
                        <MessageSquare size={16} /> Demo WhatsApp Order
                      </button>
                      <button
                        onClick={handleCheckout}
                        className="flex-1 bg-amber-800 hover:bg-amber-900 text-white text-xs font-bold py-3 px-3 rounded-xl shadow-lg transition"
                      >
                        Confirm Booking (€{cartTotal.toFixed(2)})
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
