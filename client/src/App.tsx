import React, { useState, useEffect, useMemo } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import ProductCatalog from "./components/ProductCatalog";
import CustomerDashboard from "./components/CustomerDashboard";
import ShopOwnerDashboard from "./components/ShopOwnerDashboard";
import AdminDashboard from "./components/AdminDashboard";
import AuthModal from "./components/AuthModal";
import AiCakeAssistant from "./components/AiCakeAssistant";
import AllergyBanner from "./components/AllergyBanner";
import { ShowcaseLanding } from "./components/ShowcaseLanding";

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
import { getLocalizedProductName } from "./utils/productTranslation";

export default function App() {
  const { t, lang } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  
  // Tabs & Navigation State
  const [currentTab, setCurrentTab] = useState<string>("showcase");
  const [inquiryNavigationKey, setInquiryNavigationKey] = useState(0);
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

  // Fulfillment & Checkout fields (Delivery removed - storefront pickup only)
  const [deliveryType, setDeliveryType] = useState<"pickup" | "delivery">("pickup");
  const [deliveryDateTime, setDeliveryDateTime] = useState("");
  const [deliveryTimeSlot, setDeliveryTimeSlot] = useState("10:00 AM - 01:00 PM (All days)");
  const [checkoutNotes, setCheckoutNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cash_on_delivery" | "payment_link">("cash_on_delivery");
  const [allergyInfo, setAllergyInfo] = useState("");
  const [checkoutError, setCheckoutError] = useState("");
  const [checkoutSuccessOrder, setCheckoutSuccessOrder] = useState<any | null>(null);

  const handleTabChange = (tab: string) => {
    setCurrentTab(tab);
    if (tab === "inquiry") setInquiryNavigationKey((key) => key + 1);
  };

  useEffect(() => {
    if (currentTab !== "inquiry" || loading) return;
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [currentTab, inquiryNavigationKey, loading]);

  // Guest Checkout fields (Enabled by default: Order without login)
  const [isGuestOrder, setIsGuestOrder] = useState(true);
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

  // Dynamic booking lead time calculation:
  // Custom cakes require at least 14 days (2 weeks) advance notice
  // Off-the-shelf ready bento cakes require 24 hours advance order
  const hasCustomCake = useMemo(() => cart.some((it) => it.isCustom), [cart]);
  const minBookingDate = useMemo(() => {
    const d = new Date();
    if (hasCustomCake) {
      d.setDate(d.getDate() + 14);
    } else {
      d.setHours(d.getHours() + 24);
    }
    return d.toISOString().slice(0, 16);
  }, [hasCustomCake]);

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
        setSelectedAddons((current) =>
          current.flatMap((selected) => {
            const latest = addonData.find((addon: AddonGiftItem) => addon.id === selected.id);
            return latest ? [{ ...latest, quantity: selected.quantity || 1 }] : [];
          }),
        );
      }

      const outletRes = await fetch("/api/pickup-outlets");
      if (outletRes.ok) {
        const outletData = await outletRes.json();
        if (!Array.isArray(outletData)) throw new Error("The pickup locations response was invalid.");
        setPickupOutlets(outletData);
        setSelectedOutlet((current) =>
          outletData.find((outlet: PickupOutlet) => outlet.id === current?.id) || outletData[0] || null,
        );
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
    setCurrentTab("browse");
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

    if (!selectedOutlet || !pickupOutlets.some((outlet) => outlet.id === selectedOutlet.id)) {
      setCheckoutError(
        pickupOutlets.length === 0
          ? "Store pickup is currently unavailable because no pickup locations are configured."
          : "Please select an available pickup location.",
      );
      return;
    }

    if (!user && isGuestOrder && (!guestName.trim() || !guestPhone.trim())) {
      setCheckoutError("Please provide Guest Name and Phone number to proceed.");
      return;
    }

    if (!user && isGuestOrder && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail.trim())) {
      setCheckoutError("Please provide a valid email address to receive your order updates.");
      return;
    }

    if (!user && !isGuestOrder) {
      setIsAuthOpen(true);
      setCheckoutError("Please Sign In or toggle Guest Checkout below.");
      return;
    }

    if (!deliveryDateTime) {
      setCheckoutError(hasCustomCake 
        ? "Custom cakes require at least 14 days advance booking date."
        : "Off-the-shelf bento cakes require at least 24 hours advance booking date."
      );
      return;
    }

    const checkoutRequestId =
      sessionStorage.getItem("pending_checkout_request_id") || crypto.randomUUID();
    sessionStorage.setItem("pending_checkout_request_id", checkoutRequestId);

    const payload = {
      checkoutRequestId,
      paymentMethod,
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
      deliveryType: "pickup",
      deliveryDateTime,
      deliveryTimeSlot: "10:00 AM - 01:00 PM (All days)",
      deliveryAddress: null,
      pickupOutlet: selectedOutlet.name,
      notes: checkoutNotes,
      allergyInfo,
      promoCode: appliedCoupon ? appliedCoupon.code : null,
      couponCode: appliedCoupon ? appliedCoupon.code : null,
      callbackRequested: cart.some((it) => it.callbackRequested),
      isGuestOrder: !user,
      guestName: user ? user.name : guestName,
      guestEmail: user ? user.email : guestEmail.trim(),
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

      sessionStorage.removeItem("pending_checkout_request_id");
      setCheckoutSuccessOrder(data);
      setCart([]);
      setSelectedAddons([]);
      setAppliedCoupon(null);
      setCouponCode("");
      setCheckoutNotes("");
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
    <div className="min-h-screen bg-[#fffdfb] text-[#30272b] flex flex-col font-sans pb-16 md:pb-0">
      {/* Allergy Alert Banner */}
      <AllergyBanner />

      {/* BRAND NAVIGATION HEADER */}
      <Header
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        currentTab={currentTab}
        setCurrentTab={handleTabChange}
        cartItemCount={cart.reduce((s, it) => s + it.quantity, 0)}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* MAIN APPLICATION VIEWS */}
      <main className="site-container flex-1 py-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-4">
            <span className="text-4xl animate-bounce">🎂</span>
            <p className="text-sm font-serif font-medium text-[#57313f]">{t("hero_loading")}</p>
          </div>
        ) : (
          <>
            {/* Loyalty & Referral Rewards Banner */}
            {currentTab === "dashboard" && (
              <LoyaltyReferralBanner
                user={user}
                loyaltyStatus={loyaltyStatus}
                onClaimReferral={handleClaimReferral}
              />
            )}

            {/* SCROLLABLE SHOWCASE LANDING (Hero, Services, 3-4 Cake Gallery, Process, About, FAQ, Inquiry) */}
            {(currentTab === "showcase" || currentTab === "inquiry") && (
              <ShowcaseLanding
                products={products}
                pickupOutlets={pickupOutlets}
                onNavigateToBrowse={() => {
                  setCurrentTab("browse");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                onNavigateToBuilder={() => {
                  setCurrentTab("customizer");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            )}

            {/* PRODUCT CATALOG VIEW (Full Cake Shelf with Search & 1-line Filter) */}
            {currentTab === "browse" && (
              <>
                <MultiFilterCatalog
                  categories={["All", "Bento Cakes (Off the Shelf)", "Celebration", "Birthday", "Signature", "Vegan & Gluten-Free"]}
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
                addons={addons}
                onRefreshAddons={fetchStoreDetails}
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
        deliveryAddress=""
        pickupOutlet={selectedOutlet?.name}
        totalPrice={cartTotal}
        customerName={user ? user.name : (guestName || "Guest Customer")}
        customerPhone={user ? (user.phone || "555-0100") : (guestPhone || "+31 6 12345678")}
        notes={checkoutNotes}
      />

      {/* SHOPPING CART & CHECKOUT DRAWER */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#1f1318]/75 backdrop-blur-xs">
          <div className="w-full max-w-lg h-full bg-[#fbf6f2] shadow-2xl border-l border-[#eadadd] flex flex-col overflow-hidden animate-in slide-in-from-right duration-250">
            {/* Header */}
            <div className="p-5 border-b border-[#eadadd] bg-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <ShoppingBag size={20} className="text-[#85465b]" />
                <h3 className="font-serif font-medium text-xl text-[#57313f]">{t("cart_title")}</h3>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-1.5 hover:bg-[#f5e4e6] text-[#57313f] rounded-full transition-colors cursor-pointer"
                title={lang === "nl" ? "Winkelwagen sluiten" : "Close Cart"}
              >
                <X size={20} />
              </button>
            </div>

            {/* Cart Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {checkoutSuccessOrder ? (
                <div className="text-center py-10 space-y-4">
                  <div className="w-16 h-16 bg-[#dfe8df] text-[#4d6251] rounded-full flex items-center justify-center mx-auto">
                    <Check size={32} />
                  </div>
                  <h4 className="font-serif font-medium text-xl text-[#57313f]">{t("order_success_title")}</h4>
                  <p className="text-xs text-[#786b6e] max-w-xs mx-auto">
                    {t("order_success_sub")} <strong>#{checkoutSuccessOrder.id}</strong>.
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
                  <p className="font-serif font-medium text-[#57313f]">{t("cart_empty")}</p>
                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      setCurrentTab("browse");
                    }}
                    className="px-6 py-2.5 bg-[#57313f] hover:bg-[#85465b] text-white rounded-full text-xs font-bold transition-all cursor-pointer"
                  >
                    {t("cart_browse")}
                  </button>
                </div>
              ) : (
                <>
                  {/* Cart Items List */}
                  <div className="space-y-3">
                    <h4 className="text-[11px] font-extrabold text-[#85465b] uppercase tracking-[0.14em]">{t("cart_items_heading")}</h4>
                    {cart.map((item, index) => (
                      <div key={index} className="bg-white p-3.5 rounded-[14px] border border-[#eadadd] flex gap-3 shadow-xs">
                        <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-[10px] shrink-0" />
                        <div className="flex-1 min-w-0">
                          <h5 className="font-serif font-medium text-sm text-[#57313f] truncate">{getLocalizedProductName(item, lang)}</h5>
                          {item.flavor && <p className="text-[11px] text-[#786b6e]">{item.flavor}</p>}
                          {item.size && <p className="text-[11px] text-[#786b6e]">{item.size}</p>}
                          <div className="flex items-center justify-between mt-2">
                            <span className="font-bold text-[#57313f] text-xs">€{(item.price * item.quantity).toFixed(2)}</span>
                            <div className="flex items-center border border-[#eadadd] rounded-full overflow-hidden bg-[#fbf6f2]">
                              <button onClick={() => handleUpdateQuantity(index, -1)} className="px-2.5 py-0.5 text-[#57313f] hover:bg-[#f5e4e6] text-xs font-bold cursor-pointer">-</button>
                              <span className="px-2 text-xs font-bold text-[#57313f]">{item.quantity}</span>
                              <button onClick={() => handleUpdateQuantity(index, 1)} className="px-2.5 py-0.5 text-[#57313f] hover:bg-[#f5e4e6] text-xs font-bold cursor-pointer">+</button>
                            </div>
                          </div>
                        </div>
                        <button onClick={() => handleRemoveFromCart(index)} className="text-[#786b6e] hover:text-[#85465b] p-1 self-start cursor-pointer">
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
                      <Tag size={14} className="text-amber-600" /> {t("cart_promo")}
                    </label>
                    <form onSubmit={handleVerifyCoupon} className="flex gap-2">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        placeholder={t("cart_promo_placeholder")}
                        className="flex-1 text-xs px-3 py-2 border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-amber-50/50 uppercase"
                      />
                      <button type="submit" className="px-4 py-2 bg-amber-800 hover:bg-amber-900 text-white rounded-lg text-xs font-bold transition">{t("cart_promo_apply")}</button>
                    </form>
                    {couponSuccess && <p className="text-xs text-emerald-600 font-medium flex items-center gap-1"><Check size={14} /> {couponSuccess}</p>}
                    {couponError && <p className="text-xs text-rose-600 font-medium">{couponError}</p>}
                  </div>

                  {/* Simple Contact Details (if unauthenticated) */}
                  {!user && (
                    <div className="bg-amber-100/60 border border-amber-200 rounded-xl p-4 space-y-2.5">
                      <div className="flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-amber-800" />
                        <span className="font-bold text-xs text-amber-950">{t("cart_guest_title")}</span>
                      </div>
                      <input
                        type="text"
                        placeholder={t("cart_guest_name")}
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        className="w-full text-xs px-3 py-2 border border-amber-300 rounded-lg bg-white"
                      />
                      <input
                        type="tel"
                        placeholder={t("cart_guest_phone")}
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        className="w-full text-xs px-3 py-2 border border-amber-300 rounded-lg bg-white"
                      />
                      <input
                        type="email"
                        required
                        placeholder={t("cart_guest_email")}
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        className="w-full text-xs px-3 py-2 border border-amber-300 rounded-lg bg-white"
                      />
                    </div>
                  )}

                  {/* Storefront Pickup Fulfillment Configuration */}
                  <div className="bg-white p-4 rounded-xl border border-amber-100 space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wider">{t("cart_pickup")}</h4>
                      <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                        🏪 {lang === "nl" ? "Afhalen in de Winkel (Gratis)" : "Storefront Pickup (Free)"}
                      </span>
                    </div>

                    {/* Outlet Selection */}
                    <StorePickupMap
                      outlets={pickupOutlets}
                      selectedOutletId={selectedOutlet?.id}
                      onSelectOutlet={(out) => setSelectedOutlet(out)}
                    />

                    {/* Advance Order Requirement Notice */}
                    <div className={`p-3 rounded-xl border text-xs font-medium flex items-start gap-2.5 ${
                      hasCustomCake 
                        ? "bg-amber-50 border-amber-200 text-amber-950" 
                        : "bg-emerald-50 border-emerald-200 text-emerald-950"
                    }`}>
                      <span className="text-lg">{hasCustomCake ? "🎂" : "🧁"}</span>
                      <div>
                        <p className="font-bold">
                          {hasCustomCake ? t("booking_notice_custom") : t("booking_notice_shelf")}
                        </p>
                        <p className="text-[11px] opacity-80 mt-0.5">
                          {hasCustomCake 
                            ? t("cart_lead_time_custom_help")
                            : t("cart_lead_time_shelf_help")}
                        </p>
                      </div>
                    </div>

                    {/* Booking Date & Fixed Time Slot */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-bold text-amber-900 block mb-1">{t("cart_date")} *</label>
                        <input
                          type="datetime-local"
                          min={minBookingDate}
                          value={deliveryDateTime}
                          onChange={(e) => setDeliveryDateTime(e.target.value)}
                          className="w-full text-xs px-3 py-2 border border-amber-200 rounded-lg bg-amber-50/50 text-amber-950 font-medium"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-amber-900 block mb-1">{t("pickup_time_slot_label")}</label>
                        <div className="w-full text-xs px-3 py-2 border border-amber-200 rounded-lg bg-amber-50/70 font-semibold text-amber-950 flex items-center gap-1.5 h-[38px]">
                          <span>⏰</span>
                          <span>{t("pickup_time_slot_value")}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-amber-900 block mb-1">{t("cart_allergy")}</label>
                      <input
                        type="text"
                        value={allergyInfo}
                        onChange={(e) => setAllergyInfo(e.target.value)}
                        placeholder={t("cart_allergy_placeholder")}
                        className="w-full text-xs px-3 py-2 border border-amber-200 rounded-lg bg-amber-50/50"
                      />
                    </div>
                  </div>

                  {/* Summary & Submit Controls */}
                  <div className="pt-4 border-t border-amber-100 space-y-3">
                    <div className="space-y-1.5 text-xs text-amber-900">
                      <div className="flex justify-between"><span>{t("cart_subtotal")}</span><span>€{cartSubtotal.toFixed(2)}</span></div>
                      {selectedAddons.length > 0 && <div className="flex justify-between text-amber-800 font-medium"><span>{t("cart_addons_label")}</span><span>+€{addonsTotal.toFixed(2)}</span></div>}
                      {appliedCoupon && <div className="flex justify-between text-emerald-600 font-bold"><span>{t("cart_promo_discount")} ({appliedCoupon.discountPercent}%):</span><span>-€{discountAmount.toFixed(2)}</span></div>}
                      <div className="flex justify-between text-base font-bold text-amber-950 pt-2 border-t border-amber-200"><span>{t("cart_total")}</span><span>€{cartTotal.toFixed(2)}</span></div>
                    </div>

                    <div className="p-3 bg-amber-50 border border-amber-200/80 rounded-xl text-xs text-amber-950 space-y-2">
                      <p className="font-semibold">{lang === "nl" ? "Betaalmethode" : "Payment method"}</p>
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="cash_on_delivery"
                          checked={paymentMethod === "cash_on_delivery"}
                          onChange={() => setPaymentMethod("cash_on_delivery")}
                        />
                        <span>{t("cart_payment_cod")}</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="payment_link"
                          checked={paymentMethod === "payment_link"}
                          onChange={() => setPaymentMethod("payment_link")}
                        />
                        <span>{t("cart_payment_link")}</span>
                      </label>
                      <p className="text-[11px]">{t("cart_payment_notice")}</p>
                    </div>

                    {checkoutError && <p className="text-xs text-rose-600 font-medium text-center">{checkoutError}</p>}

                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => setIsDemoWhatsAppOpen(true)}
                        className="flex-1 border border-[#cfaeb8] text-[#57313f] hover:bg-[#f5e4e6] text-xs font-bold py-3 px-3 rounded-full flex items-center justify-center gap-1.5 transition cursor-pointer"
                      >
                        <MessageSquare size={16} /> {t("cart_whatsapp")}
                      </button>
                      <button
                        onClick={handleCheckout}
                        disabled={!selectedOutlet || pickupOutlets.length === 0}
                        className="flex-1 bg-[#57313f] hover:bg-[#85465b] text-white text-xs font-bold py-3 px-3 rounded-full transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {t("cart_confirm")} (€{cartTotal.toFixed(2)})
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
