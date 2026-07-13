import React, { useState, useEffect } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Homepage from "./components/Homepage";
import ProductCatalog from "./components/ProductCatalog";
import CustomCakeBuilder from "./components/CustomCakeBuilder";
import CustomerDashboard from "./components/CustomerDashboard";
import StaffDashboard from "./components/StaffDashboard";
import AdminDashboard from "./components/AdminDashboard";
import AuthModal from "./components/AuthModal";
import AiCakeAssistant from "./components/AiCakeAssistant";
import { Product, CustomCakeOptions, HomepageContent, User, Coupon } from "./types";
import { ShoppingBag, X, Calendar, Clock, Trash2, Tag, Check, HelpCircle, ArrowRight } from "lucide-react";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  
  // Tabs & Navigation State
  const [currentTab, setCurrentTab] = useState<string>("home");
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Core Store Config & Product State
  const [products, setProducts] = useState<Product[]>([]);
  const [customOptions, setCustomOptions] = useState<CustomCakeOptions | null>(null);
  const [homepageContent, setHomepageContent] = useState<HomepageContent | null>(null);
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
  const [deliveryDateTime, setDeliveryDateTime] = useState("");
  const [checkoutNotes, setCheckoutNotes] = useState("");
  const [checkoutError, setCheckoutError] = useState("");
  const [checkoutSuccessOrder, setCheckoutSuccessOrder] = useState<any | null>(null);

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
    } catch (err) {
      console.error("Error loading store configurations:", err);
    } finally {
      setLoading(false);
    }
  };

  // Check auth session on load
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
      } else {
        // Clear stale session
        localStorage.removeItem("sweet_delight_token");
      }
    } catch (err) {
      console.error("Session verification failed:", err);
    }
  };

  useEffect(() => {
    verifySession();
    fetchStoreDetails();
  }, []);

  // Save cart to localStorage
  useEffect(() => {
    localStorage.setItem("sweet_delight_cart", JSON.stringify(cart));
  }, [cart]);

  const handleAuthSuccess = (newToken: string, authenticatedUser: User) => {
    localStorage.setItem("sweet_delight_token", newToken);
    setToken(newToken);
    setUser(authenticatedUser);
    setIsAuthOpen(false);

    // Dynamic routing after login based on role
    if (authenticatedUser.role === "staff") {
      setCurrentTab("staff-dashboard");
    } else if (authenticatedUser.role === "admin") {
      setCurrentTab("admin-dashboard");
    } else {
      setCurrentTab("dashboard");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("sweet_delight_token");
    setToken(null);
    setUser(null);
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
    const body = isWishlisted ? undefined : JSON.stringify({ productId });

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${savedToken}`,
        },
        body,
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data);
      } else {
        console.error("Failed to update wishlist:", data.error);
      }
    } catch (err) {
      console.error("Error updating wishlist:", err);
    }
  };

  // Cart operations
  const handleAddToCart = (item: any) => {
    setCart((prev) => {
      // For standard items, group by ID + specifications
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

  const handleRemoveFromCart = (index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateQuantity = (index: number, change: number) => {
    setCart((prev) => {
      const updated = [...prev];
      const newQty = updated[index].quantity + change;
      if (newQty <= 0) {
        return prev.filter((_, i) => i !== index);
      }
      updated[index].quantity = newQty;
      return updated;
    });
  };

  // Subtotal calculations
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount = appliedCoupon ? (cartSubtotal * appliedCoupon.discountPercent) / 100 : 0;
  const deliverySurcharge = deliveryType === "delivery" ? 15 : 0;
  const cartTotal = Math.max(0, cartSubtotal - discountAmount + deliverySurcharge);

  // Apply discount coupon code
  const handleVerifyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError("");
    setCouponSuccess("");

    if (!couponCode.trim()) return;

    try {
      const res = await fetch("/api/coupons/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode.trim().toUpperCase() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to verify coupon");

      setAppliedCoupon(data);
      setCouponSuccess(`Successfully applied! You saved ${data.discountPercent}% off.`);
    } catch (err: any) {
      setCouponError(err.message);
      setAppliedCoupon(null);
    }
  };

  // Execute Order checkout submit
  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError("");
    setCheckoutSuccessOrder(null);

    if (!user) {
      setIsAuthOpen(true);
      setCheckoutError("Please Sign In or Register to schedule your order.");
      return;
    }

    if (cart.length === 0) {
      setCheckoutError("Your shopping cart is currently empty.");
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
      deliveryType,
      deliveryDateTime,
      deliveryAddress: deliveryType === "delivery" ? deliveryAddress : null,
      notes: checkoutNotes,
      couponCode: appliedCoupon ? appliedCoupon.code : null,
      callbackRequested: cart.some(it => it.callbackRequested),
    };

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Order creation failed");

      // Success
      setCheckoutSuccessOrder(data);
      setCart([]); // Clear cart
      setAppliedCoupon(null);
      setCouponCode("");
      setCheckoutNotes("");
      setDeliveryAddress("");
      setDeliveryDateTime("");
      
      // Delay transition to active tracking screen
      setTimeout(() => {
        setIsCartOpen(false);
        setCheckoutSuccessOrder(null);
        setCurrentTab("dashboard");
      }, 5000);

    } catch (err: any) {
      setCheckoutError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-amber-50/30 flex flex-col font-sans">
      
      {/* 1. BRAND NAVIGATION HEADER */}
      <Header
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        cartItemCount={cart.reduce((s, it) => s + it.quantity, 0)}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* 2. MAIN APPLICATION VIEWS COMPILER */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-4">
            <span className="text-4xl animate-bounce">🎂</span>
            <p className="text-sm font-serif font-semibold text-amber-950">Preheating the ovens at Sweet Delight...</p>
          </div>
        ) : (
          <>
            {currentTab === "home" && homepageContent && (
              <Homepage
                homepageContent={homepageContent}
                products={products}
                onNavigateToBuilder={() => setCurrentTab("customizer")}
                onNavigateToBrowse={() => setCurrentTab("browse")}
              />
            )}

            {currentTab === "browse" && (
              <ProductCatalog
                products={products}
                user={user}
                onAddToCart={handleAddToCart}
                onRefreshProducts={fetchStoreDetails}
                onToggleWishlist={handleToggleWishlist}
              />
            )}

            {currentTab === "customizer" && customOptions && (
              <CustomCakeBuilder
                customOptions={customOptions}
                onAddToCart={handleAddToCart}
              />
            )}

            {currentTab === "dashboard" && user && (
              <CustomerDashboard
                user={user}
                products={products}
                onRefreshOrders={fetchStoreDetails}
                onLogout={handleLogout}
                onToggleWishlist={handleToggleWishlist}
                onAddToCart={handleAddToCart}
              />
            )}

            {currentTab === "staff-dashboard" && user && user.role === "staff" && (
              <StaffDashboard onRefreshOrders={fetchStoreDetails} />
            )}

            {currentTab === "admin-dashboard" && user && user.role === "admin" && customOptions && homepageContent && (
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

      {/* 3. PERSISTENT FLOATING SUGARPLUM AI CONSULTANT */}
      <AiCakeAssistant currentSelection={cart.find(it => it.isCustom)?.customSpecs} />

      {/* 4. BRANDED PASTRY FOOTER */}
      <Footer />

      {/* 5. USER SESSION MODAL */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      {/* 6. SLIDE-OUT SHOPPING CART & CHECKOUT DRAWER */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-lg h-full bg-amber-50 shadow-2xl border-l border-amber-100 flex flex-col overflow-hidden animate-in slide-in-from-right duration-250">
            
            {/* Drawer Header */}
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

            {/* Cart Body Scrollable area */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              
              {checkoutSuccessOrder ? (
                // Order Success screen
                <div className="text-center py-10 space-y-4">
                  <span className="text-5xl">🎉</span>
                  <h4 className="text-xl font-serif font-bold text-green-800">Order Scheduled Successfully!</h4>
                  <p className="text-xs text-amber-950/70 leading-relaxed">
                    Thank you! Your order code is <strong className="font-mono text-pink-700">{checkoutSuccessOrder.id}</strong>. We have alerted our decorators. 
                  </p>
                  <p className="text-[11px] text-amber-900/50 italic">
                    Redirecting you to active Order Tracking inside your dashboard...
                  </p>
                  <div className="p-4 bg-pink-50 border border-pink-100 rounded-2xl text-xs text-left text-pink-950">
                    <strong>Pickup/Delivery Date:</strong> {new Date(checkoutSuccessOrder.deliveryDateTime).toLocaleString()}<br />
                    <strong>Mode:</strong> <span className="capitalize">{checkoutSuccessOrder.deliveryType}</span>
                  </div>
                </div>
              ) : cart.length === 0 ? (
                // Empty Cart view
                <div className="text-center py-20 space-y-3">
                  <span className="text-4xl">🧁</span>
                  <h4 className="font-serif font-bold text-base text-amber-950">Your baking tray is empty!</h4>
                  <p className="text-xs text-amber-950/60 leading-relaxed max-w-xs mx-auto">
                    Browse our Signature collection or start designing a tiered custom cake in our interactive studio.
                  </p>
                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      setCurrentTab("browse");
                    }}
                    className="px-4 py-2 bg-pink-600 text-white hover:bg-pink-700 text-xs font-semibold rounded-xl transition-all cursor-pointer"
                  >
                    Browse signature cakes
                  </button>
                </div>
              ) : (
                // Filled Cart
                <div className="space-y-6">
                  
                  {/* Cart items list */}
                  <div className="space-y-4">
                    {cart.map((item, index) => (
                      <div key={index} className="p-3 bg-white border border-amber-100 rounded-2xl flex gap-3 text-xs">
                        <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-xl border border-amber-100 shrink-0" />
                        <div className="flex-1 space-y-1">
                          <strong className="text-amber-950 block leading-tight">{item.name}</strong>
                          {item.flavor && <span className="text-amber-900/60 block">Sponge: {item.flavor}</span>}
                          {item.size && <span className="text-amber-900/60 block">Size: {item.size}</span>}
                          {item.isCustom && <span className="inline-block bg-pink-100 text-pink-800 text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase">Custom design</span>}
                          
                          {/* Sizing multipliers breakdown */}
                          <div className="flex justify-between items-center pt-2">
                            <span className="font-serif font-bold text-pink-600 text-sm">${(item.price * item.quantity).toFixed(2)}</span>
                            <div className="flex items-center gap-2 border border-amber-200/60 rounded-lg p-0.5 bg-amber-50/10">
                              <button onClick={() => handleUpdateQuantity(index, -1)} className="px-1.5 py-0.5 hover:bg-amber-100 text-amber-950 rounded font-bold cursor-pointer">-</button>
                              <span className="font-bold text-[11px] px-1 text-amber-950">{item.quantity}</span>
                              <button onClick={() => handleUpdateQuantity(index, 1)} className="px-1.5 py-0.5 hover:bg-amber-100 text-amber-950 rounded font-bold cursor-pointer">+</button>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => handleRemoveFromCart(index)}
                          className="text-amber-900/40 hover:text-red-500 self-start p-1 cursor-pointer"
                          title="Remove item"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Promo Coupons Code box */}
                  <div className="p-4 bg-white border border-amber-100 rounded-2xl space-y-3 shadow-sm">
                    <span className="text-xs font-serif font-semibold text-amber-950 flex items-center gap-1">
                      <Tag size={14} className="text-pink-600" /> Apply Coupon / Welcome Offer
                    </span>

                    {couponError && <p className="text-[10px] text-red-600">{couponError}</p>}
                    {couponSuccess && <p className="text-[10px] text-green-700 bg-green-50 px-2 py-1 rounded border border-green-200 font-medium">{couponSuccess}</p>}

                    <form onSubmit={handleVerifyCoupon} className="flex gap-2">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        placeholder="e.g. WELCOME10"
                        className="flex-1 px-3 py-1.5 text-xs bg-amber-50/20 border border-amber-200 focus:border-pink-300 focus:outline-none rounded-xl text-amber-950 font-bold"
                      />
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-amber-950 hover:bg-amber-900 text-white rounded-xl text-xs font-semibold cursor-pointer shrink-0"
                      >
                        Apply
                      </button>
                    </form>
                  </div>

                  {/* Checkout Schedule Form */}
                  <form onSubmit={handleCheckout} className="p-4 bg-white border border-amber-100 rounded-3xl space-y-4 shadow-sm text-xs">
                    <h4 className="font-serif font-bold text-amber-950 border-b border-amber-100 pb-2">Schedule Pickup & Delivery</h4>

                    {checkoutError && <p className="text-[10px] text-red-600 bg-red-50 p-2.5 rounded-lg font-semibold border border-red-200">{checkoutError}</p>}

                    {/* Mode toggle */}
                    <div className="grid grid-cols-2 gap-2 bg-amber-100/20 p-0.5 rounded-lg border border-amber-100">
                      <button
                        type="button"
                        onClick={() => setDeliveryType("pickup")}
                        className={`py-1.5 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                          deliveryType === "pickup" ? "bg-white text-pink-700 shadow-xs" : "text-amber-900"
                        }`}
                      >
                        Storefront Pickup (Free)
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeliveryType("delivery")}
                        className={`py-1.5 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                          deliveryType === "delivery" ? "bg-white text-pink-700 shadow-xs" : "text-amber-900"
                        }`}
                      >
                        Local Delivery (+$15)
                      </button>
                    </div>

                    {/* Delivery address (if delivery) */}
                    {deliveryType === "delivery" && (
                      <div>
                        <label className="block text-amber-900/60 font-semibold mb-1">Delivery Address</label>
                        <input
                          type="text"
                          required
                          value={deliveryAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          placeholder="e.g. 123 Maple Rd, Frosting Hills"
                          className="w-full px-3 py-2 bg-amber-50/20 border border-amber-200 focus:border-pink-300 focus:outline-none rounded-xl text-amber-950 font-medium"
                        />
                      </div>
                    )}

                    {/* Date picker */}
                    <div>
                      <label className="block text-amber-900/60 font-semibold mb-1">Scheduled Date & Time</label>
                      <input
                        type="datetime-local"
                        required
                        value={deliveryDateTime}
                        onChange={(e) => setDeliveryDateTime(e.target.value)}
                        className="w-full px-3 py-2 bg-amber-50/20 border border-amber-200 focus:border-pink-300 focus:outline-none rounded-xl text-amber-950 font-semibold"
                      />
                    </div>

                    {/* Additional Notes */}
                    <div>
                      <label className="block text-amber-900/60 font-semibold mb-1">Special Instruction or Gift message</label>
                      <textarea
                        value={checkoutNotes}
                        onChange={(e) => setCheckoutNotes(e.target.value)}
                        rows={2}
                        placeholder="e.g. Ring doorbell on arrival, leave package on side-table..."
                        className="w-full px-3 py-2 bg-amber-50/20 border border-amber-200 focus:border-pink-300 focus:outline-none rounded-xl text-amber-950 placeholder:text-amber-900/35"
                      />
                    </div>

                    {/* Pricing total */}
                    <div className="border-t border-amber-100/60 pt-3.5 space-y-1.5">
                      <div className="flex justify-between">
                        <span className="text-amber-900/60 font-medium">Cart Subtotal:</span>
                        <span className="font-semibold text-amber-950">${cartSubtotal.toFixed(2)}</span>
                      </div>
                      {appliedCoupon && (
                        <div className="flex justify-between text-green-700">
                          <span>Promo Discount ({appliedCoupon.discountPercent}%):</span>
                          <span>-${discountAmount.toFixed(2)}</span>
                        </div>
                      )}
                      {deliveryType === "delivery" && (
                        <div className="flex justify-between text-amber-900/60">
                          <span>Delivery Surcharge:</span>
                          <span>+$15.00</span>
                        </div>
                      )}
                      <div className="flex justify-between font-serif font-bold text-amber-950 text-sm border-t border-amber-50 pt-2">
                        <span>Total Checkout Price:</span>
                        <span className="text-pink-600 text-lg">${cartTotal.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Complete button */}
                    <button
                      type="submit"
                      className="w-full py-3 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-xl shadow-md transition-all cursor-pointer text-xs"
                    >
                      {user ? "Confirm & Schedule Order" : "Sign In to Schedule"}
                    </button>

                  </form>

                </div>
              )}

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
