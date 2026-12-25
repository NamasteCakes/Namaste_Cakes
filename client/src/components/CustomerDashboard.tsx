import React, { useState, useEffect } from "react";
import { ClipboardList, MapPin, Trash2, Clock, Send, MessageSquare, ShieldCheck, Heart, Star, X } from "lucide-react";
import { Order, User, ChatMessage, OrderStatus, Product } from "../types";
import { useLanguage } from "../context/LanguageContext";
import { getLocalizedProductName } from "../utils/productTranslation";

interface CustomerDashboardProps {
  user: User;
  products: Product[];
  onRefreshOrders: () => void;
  onLogout: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (item: any) => void;
}

export default function CustomerDashboard({ user, products, onRefreshOrders, onLogout, onToggleWishlist, onAddToCart }: CustomerDashboardProps) {
  const { t, lang } = useLanguage();
  const isNl = lang === "nl";
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);

  // Reviews states
  const [reviewingProduct, setReviewingProduct] = useState<Product | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");
  const [reviewError, setReviewError] = useState("");

  const handleOpenReviewModal = (productId: string) => {
    const p = products.find(prod => prod.id === productId);
    if (p) {
      setReviewingProduct(p);
      setReviewRating(5);
      setReviewText("");
      setReviewSuccess("");
      setReviewError("");
    } else {
      alert("This item is no longer available in our active catalog.");
    }
  };

  const handleReviewSubmitInDashboard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim() || !reviewingProduct) return;
    setReviewError("");
    setReviewSuccess("");

    try {
      const token = localStorage.getItem("sweet_delight_token");
      const res = await fetch(`/api/products/${reviewingProduct.id}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rating: reviewRating, text: reviewText.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit review");

      setReviewSuccess("Review submitted successfully! It will appear once approved by administration.");
      setReviewText("");
      onRefreshOrders(); // Refresh order state to show anything updated
      
      setTimeout(() => {
        setReviewingProduct(null);
      }, 2000);
    } catch (err: any) {
      setReviewError(err.message);
    }
  };

  // Profile management states
  const [addresses, setAddresses] = useState<string[]>(user.addresses || []);
  const [newAddress, setNewAddress] = useState("");
  const [phone, setPhone] = useState(user.phone || "");

  // Chat message state
  const [chatInput, setChatInput] = useState("");

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("sweet_delight_token");
      const res = await fetch("/api/orders", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch orders");
      setOrders(data);
      // Auto-select first order if none active
      if (data.length > 0 && !activeOrder) {
        setActiveOrder(data[0]);
      } else if (activeOrder) {
        // Refresh active order reference
        const updated = data.find((o: Order) => o.id === activeOrder.id);
        if (updated) setActiveOrder(updated);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleAddAddress = () => {
    if (!newAddress.trim()) return;
    setAddresses((prev) => [...prev, newAddress.trim()]);
    setNewAddress("");
  };

  const handleRemoveAddress = (index: number) => {
    setAddresses((prev) => prev.filter((_, i) => i !== index));
  };

  const handleGDPRDelete = async () => {
    const confirmDelete = window.confirm(
      "Are you absolutely sure you want to delete your account? All of your orders, address logs, and chat records will be completely scrubbed from our systems under GDPR compliance regulations. This action is irreversible."
    );
    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("sweet_delight_token");
      const res = await fetch("/api/auth/delete-account", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      alert(data.message);
      onLogout();
    } catch (err: any) {
      alert("Error deleting account: " + err.message);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !activeOrder) return;

    try {
      const token = localStorage.getItem("sweet_delight_token");
      const res = await fetch(`/api/orders/${activeOrder.id}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: chatInput.trim() }),
      });
      if (!res.ok) throw new Error("Failed to post message");
      const newMessage = await res.json();

      setChatInput("");
      // Append locally to prevent latency
      if (activeOrder) {
        setActiveOrder((prev) =>
          prev
            ? {
                ...prev,
                messages: [...(prev.messages || []), newMessage],
              }
            : null
        );
      }
      fetchOrders();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Timeline render helpers
  const statuses: OrderStatus[] = ["Received", "Baking", "Ready", "Delivered", "Completed"];
  const getStatusLabel = (st: string) => {
    switch (st) {
      case "Received": return t("status_received");
      case "Baking": return t("status_baking");
      case "Ready": return isNl ? "Klaar voor Ophalen" : "Ready";
      case "Decorating": return t("status_decorating");
      case "Quality Check": return t("status_quality_check");
      case "Out for Delivery": return t("status_out_delivery");
      case "Delivered": return isNl ? "Opgehaald / Geleverd" : "Delivered";
      case "Completed": return t("status_completed");
      case "Cancelled": return t("status_cancelled");
      default: return st;
    }
  };
  const getDeliveryModeLabel = (mode: string) => {
    if (mode === "pickup") return isNl ? "Winkel Ophalen" : "Storefront Pickup";
    if (mode === "delivery") return isNl ? "Bezorging" : "Local Delivery";
    return mode;
  };
  const getShapeLabel = (sh: string) => {
    if (sh === "Round") return isNl ? "Rond" : "Round";
    if (sh === "Heart") return isNl ? "Hart" : "Heart";
    if (sh === "Square") return isNl ? "Vierkant" : "Square";
    return sh;
  };
  const getStatusIndex = (status: OrderStatus) => {
    if (status === "Cancelled") return -1;
    return statuses.indexOf(status);
  };

  return (
    <div className="space-y-8">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-pink-500 to-rose-600 rounded-3xl p-6 md:p-8 text-white shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full text-pink-100">
            {t("dash_personal_account")}
          </span>
          <h2 className="text-3xl font-serif font-bold mt-2">{t("dash_welcome_back")}, {user.name}!</h2>
          <p className="text-xs sm:text-sm text-pink-100 mt-1">
            {t("dash_tagline")}
          </p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleGDPRDelete}
            className="px-4 py-2 bg-rose-900/30 hover:bg-rose-900/50 border border-rose-300/30 text-rose-100 font-semibold text-xs rounded-xl transition-all cursor-pointer"
          >
            {t("dash_gdpr_btn")}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Order list and Tracker */}
        <div className="lg:col-span-8 space-y-6">
          
          <div className="bg-white border border-amber-100 rounded-3xl p-5 sm:p-6 shadow-sm">
            <h3 className="font-serif font-bold text-lg text-amber-950 mb-4 flex items-center gap-2">
              <ClipboardList size={20} className="text-pink-600" /> {t("dash_active_tracker")}
            </h3>

            {loading ? (
              <p className="text-sm text-amber-900/50 italic text-center py-8">{t("dash_loading_orders")}</p>
            ) : orders.length === 0 ? (
              <div className="text-center py-12">
                <span className="text-3xl">🎂</span>
                <h4 className="text-base font-semibold text-amber-950 mt-2">{t("dash_no_orders")}</h4>
                <p className="text-xs text-amber-900/60 mt-1">{t("dash_no_orders_desc")}</p>
              </div>
            ) : (
              <div className="space-y-6">
                
                {/* Tracker selector list */}
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none whitespace-nowrap">
                  {orders.map((o) => (
                    <button
                      key={o.id}
                      onClick={() => setActiveOrder(o)}
                      className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all border cursor-pointer ${
                        activeOrder?.id === o.id
                          ? "bg-pink-600 text-white border-pink-600 shadow-md shadow-pink-100"
                          : "bg-amber-50/50 text-amber-950 border-amber-100 hover:bg-amber-100/30"
                      }`}
                    >
                      {o.id} ({getStatusLabel(o.status)})
                    </button>
                  ))}
                </div>

                {/* Tracking Progress Card */}
                {activeOrder && (
                  <div className="border border-amber-100/60 bg-amber-50/20 rounded-2xl p-4 sm:p-5 space-y-5">
                    
                    {/* Top status info */}
                    <div className="flex justify-between items-center flex-wrap gap-2">
                      <div>
                        <span className="text-[10px] text-amber-900/50 uppercase tracking-widest block">{t("dash_order_code")}</span>
                        <span className="text-base font-mono font-bold text-amber-950">{activeOrder.id}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-amber-900/50 uppercase tracking-widest block">{t("dash_delivery_mode")}</span>
                        <span className="text-sm font-semibold text-pink-700 capitalize">{getDeliveryModeLabel(activeOrder.deliveryType)}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-amber-900/50 uppercase tracking-widest block">{t("dash_total_cost")}</span>
                        <span className="text-base font-serif font-bold text-amber-950">€{activeOrder.totalPrice.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Timeline Tracker */}
                    {activeOrder.status === "Cancelled" ? (
                      <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-center text-red-800 font-medium text-xs">
                        {t("dash_order_cancelled")}
                      </div>
                    ) : (
                      <div className="relative pt-6 pb-2">
                        {/* Progress Bar Line */}
                        <div className="absolute top-9 left-[10%] right-[10%] h-1 bg-amber-200 -z-10"></div>
                        <div
                          className="absolute top-9 left-[10%] h-1 bg-pink-600 -z-10 transition-all duration-500"
                          style={{
                            width: `${(getStatusIndex(activeOrder.status) / (statuses.length - 1)) * 80}%`,
                          }}
                        ></div>

                        {/* Milestones */}
                        <div className="flex justify-between items-center text-center">
                          {statuses.map((st, index) => {
                            const isCompleted = index <= getStatusIndex(activeOrder.status);
                            const isActive = index === getStatusIndex(activeOrder.status);

                            return (
                              <div key={st} className="flex flex-col items-center flex-1 relative">
                                <div
                                  className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full border-2 flex items-center justify-center font-bold text-[10px] sm:text-xs transition-all ${
                                    isCompleted
                                      ? "bg-pink-600 border-pink-600 text-white shadow-md shadow-pink-100"
                                      : "bg-white border-amber-200 text-amber-900/40"
                                  } ${isActive ? "ring-4 ring-pink-100 animate-pulse" : ""}`}
                                >
                                  {index + 1}
                                </div>
                                <span className={`text-[9px] sm:text-[10px] font-semibold tracking-tight mt-2 block ${
                                  isActive ? "text-pink-700 font-bold" : "text-amber-900/60"
                                }`}>
                                  {getStatusLabel(st)}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Specifications breakdown */}
                    <div className="bg-white border border-amber-100 p-4 rounded-xl space-y-3">
                      <span className="text-xs font-bold text-amber-950 uppercase tracking-wider block">{t("dash_cake_config")}</span>
                      {activeOrder.items.map((it) => (
                        <div key={it.id} className="flex justify-between items-start text-xs border-b border-amber-50 pb-2">
                          <div>
                            <span className="font-bold text-amber-950 block">{getLocalizedProductName(it, lang)} x{it.quantity}</span>
                            {it.size && <span className="text-amber-900/60 block mt-0.5">{isNl ? "Formaat" : "Size"}: {it.size}</span>}
                            {it.flavor && <span className="text-amber-900/60 block">{isNl ? "Cakebasis" : "Sponge"}: {it.flavor}</span>}
                            {it.isCustom && it.customSpecs && (
                              <div className="mt-1 pl-2 border-l-2 border-pink-300 text-pink-950 space-y-0.5 bg-pink-50/50 p-1.5 rounded-lg">
                                <span className="block"><strong>{isNl ? "Vorm" : "Shape"}:</strong> {getShapeLabel(it.customSpecs.shape)}</span>
                                <span className="block"><strong>{isNl ? "Vulling" : "Filling"}:</strong> {it.customSpecs.filling}</span>
                                <span className="block"><strong>{isNl ? "Glazuur" : "Frosting"}:</strong> {it.customSpecs.frosting}</span>
                                <span className="block"><strong>{isNl ? "Kleurschema" : "Color Scheme"}:</strong> {it.customSpecs.colorTheme}</span>
                                <span className="block"><strong>{isNl ? "Tekst op Taart" : "Message Script"}:</strong> "{it.customSpecs.message}"</span>
                                {it.customSpecs.toppings?.length > 0 && (
                                  <span className="block"><strong>{isNl ? "Decoraties" : "Toppings"}:</strong> {it.customSpecs.toppings.join(", ")}</span>
                                )}
                              </div>
                            )}
                          </div>
                          <span className="font-semibold text-amber-950 shrink-0">€{(it.price * it.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                      <div className="flex justify-between items-center pt-2 text-xs font-semibold">
                        <span className="text-amber-900/60">{t("dash_scheduled_date")}</span>
                        <span className="text-amber-950">{new Date(activeOrder.deliveryDateTime).toLocaleString(isNl ? "nl-NL" : "en-US")}</span>
                      </div>
                      {activeOrder.deliveryAddress && (
                        <div className="flex justify-between items-start text-xs pt-1">
                          <span className="text-amber-900/60 font-semibold">{t("dash_delivery_dest")}</span>
                          <span className="text-amber-950 text-right max-w-[200px]">{activeOrder.deliveryAddress}</span>
                        </div>
                      )}
                      {activeOrder.notes && (
                        <div className="p-3 bg-amber-100/25 border border-amber-200/50 rounded-lg text-[11px] text-amber-900/70">
                          <strong>{t("dash_note_bakery")}</strong> "{activeOrder.notes}"
                        </div>
                      )}
                    </div>

                    {/* Rate and Review Option for Completed Orders */}
                    {activeOrder.status === "Completed" && (
                      <div className="p-4 bg-pink-50/50 border border-pink-100 rounded-2xl space-y-2">
                        <span className="text-xs font-serif font-bold text-pink-950 flex items-center gap-1">
                          {t("dash_feedback_title")}
                        </span>
                        <p className="text-[10px] text-amber-900/60 leading-relaxed">
                          {t("dash_feedback_desc")}
                        </p>
                        <div className="flex flex-col gap-2 pt-1">
                          {activeOrder.items
                            .filter(it => !it.isCustom) // Only review standard products in catalog
                            .map(it => (
                              <div key={it.id} className="flex justify-between items-center bg-white p-2.5 border border-amber-100 rounded-xl text-xs shadow-xs">
                                <span className="font-semibold text-amber-950 truncate max-w-[180px]">{it.name}</span>
                                <button
                                  type="button"
                                  onClick={() => handleOpenReviewModal(it.id.split("-")[0])} // Split key modifier if exists
                                  className="px-3 py-1.5 bg-amber-950 hover:bg-amber-900 text-white rounded-lg text-[10px] font-bold transition-all cursor-pointer shadow-xs whitespace-nowrap"
                                >
                                  {t("dash_write_review")}
                                </button>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}

                  </div>
                )}

              </div>
            )}
          </div>

          {/* Past Orders History Card */}
          <div className="bg-white border border-amber-100 rounded-3xl p-5 sm:p-6 shadow-sm">
            <h3 className="font-serif font-bold text-lg text-amber-950 mb-3">{t("dash_order_history")}</h3>
            <div className="overflow-x-auto whitespace-nowrap">
              <table className="w-full text-xs text-left text-amber-950/80">
                <thead className="bg-amber-50 text-[10px] text-amber-900/50 uppercase tracking-wider font-semibold border-b border-amber-100">
                  <tr>
                    <th className="px-3 py-3">{t("dash_th_order")}</th>
                    <th className="px-3 py-3">{t("dash_th_date")}</th>
                    <th className="px-3 py-3">{t("dash_th_items")}</th>
                    <th className="px-3 py-3">{t("dash_th_mode")}</th>
                    <th className="px-3 py-3">{t("dash_th_status")}</th>
                    <th className="px-3 py-3">{t("dash_th_total")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-amber-50/20">
                      <td className="px-3 py-4 font-mono font-bold text-pink-700">{o.id}</td>
                      <td className="px-3 py-4 text-amber-900/60">{new Date(o.createdAt).toLocaleDateString(isNl ? "nl-NL" : "en-US")}</td>
                      <td className="px-3 py-4 font-medium">{o.items.length} {isNl ? "artikel(en)" : "item(s)"}</td>
                      <td className="px-3 py-4 capitalize text-amber-900/60">{getDeliveryModeLabel(o.deliveryType)}</td>
                      <td className="px-3 py-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          o.status === "Completed"
                            ? "bg-green-100 text-green-800"
                            : o.status === "Cancelled"
                            ? "bg-red-100 text-red-800"
                            : "bg-blue-100 text-blue-800"
                        }`}>
                          {getStatusLabel(o.status)}
                        </span>
                      </td>
                      <td className="px-3 py-4 font-semibold text-amber-950">€{o.totalPrice.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* My Wishlist Section */}
          {(() => {
            const wishlistedProducts = products.filter(p => user.wishlist?.includes(p.id));
            return (
              <div className="bg-white border border-amber-100 rounded-3xl p-5 sm:p-6 shadow-sm">
                <h3 className="font-serif font-bold text-lg text-amber-950 mb-3 flex items-center gap-2">
                  <Heart size={20} className="text-pink-600 fill-pink-600" /> {t("dash_wishlist")} ({wishlistedProducts.length})
                </h3>
                {wishlistedProducts.length === 0 ? (
                  <div className="text-center py-8 text-xs text-amber-900/50 italic bg-amber-50/20 border border-dashed border-amber-200 rounded-2xl">
                    {t("dash_wishlist_empty")}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {wishlistedProducts.map((p) => (
                      <div key={p.id} className="p-3 bg-amber-50/20 border border-amber-100 rounded-2xl flex gap-3 text-xs items-center justify-between">
                        <div className="flex gap-2 items-center truncate">
                          <img src={p.image} alt={p.name} className="w-10 h-10 object-cover rounded-lg border border-amber-100 shrink-0" />
                          <div className="truncate">
                            <strong className="text-amber-950 block leading-tight truncate">{getLocalizedProductName(p, lang)}</strong>
                            <span className="text-pink-600 font-bold font-mono">€{p.price.toFixed(2)}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              const item = {
                                id: p.id + "-Standard",
                                name: p.name,
                                price: p.price,
                                quantity: 1,
                                image: p.image,
                                flavor: p.flavors[0] || "Standard",
                                size: p.sizes[0] || "Standard",
                                isCustom: false,
                              };
                              onAddToCart(item);
                            }}
                            className="px-2.5 py-1.5 bg-pink-600 text-white hover:bg-pink-700 text-[10px] font-bold rounded-lg transition-colors cursor-pointer animate-pulse-once"
                          >
                            {t("dash_add_cart")}
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleWishlist(p.id)}
                            className="text-amber-900/40 hover:text-red-500 p-1.5 hover:bg-amber-100/50 rounded-lg transition-colors cursor-pointer"
                            title={t("dash_remove_wishlist")}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

        </div>

        {/* Right Side: Communication Queue & Saved Addresses */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Custom chat queue */}
          {activeOrder && activeOrder.items.some(item => item.isCustom) && (
            <div className="bg-white border border-amber-100 rounded-3xl p-5 shadow-sm flex flex-col h-[380px]">
              <h3 className="font-serif font-semibold text-sm text-amber-950 flex items-center gap-1.5 border-b border-amber-100 pb-2">
                <MessageSquare size={16} className="text-pink-600" /> {t("dash_chat_chef")} {activeOrder.id}
              </h3>

              {/* Chat screen box */}
              <div className="flex-1 overflow-y-auto py-3 space-y-3.5 pr-1">
                {(!activeOrder.messages || activeOrder.messages.length === 0) ? (
                  <p className="text-[11px] text-amber-900/50 italic text-center py-6 leading-relaxed">
                    {t("dash_chat_empty")}
                  </p>
                ) : (
                  activeOrder.messages.map((m) => (
                    <div key={m.id} className={`flex flex-col ${m.sender === "customer" ? "items-end" : "items-start"}`}>
                      <span className="text-[9px] text-amber-900/50 tracking-wide font-medium leading-none mb-1">
                        {m.sender === "customer" ? t("dash_chat_you") : `${m.senderName} (${t("dash_chat_bakery")})`}
                      </span>
                      <div className={`px-3 py-2 rounded-xl text-xs leading-normal max-w-[90%] ${
                        m.sender === "customer"
                          ? "bg-amber-950 text-amber-50 rounded-tr-none"
                          : "bg-amber-100/50 border border-amber-200 text-amber-950 rounded-tl-none shadow-sm"
                      }`}>
                        {m.text}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Send message form */}
              <form onSubmit={handleSendMessage} className="pt-2 border-t border-amber-100 flex gap-2">
                <input
                  type="text"
                  required
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={t("dash_chat_placeholder")}
                  className="flex-1 px-3 py-2 text-xs bg-amber-50/20 border border-amber-200 focus:border-pink-300 focus:outline-none focus:ring-1 focus:ring-pink-300 rounded-xl text-amber-950"
                />
                <button
                  type="submit"
                  className="p-2 bg-pink-600 hover:bg-pink-700 text-white rounded-xl transition-colors cursor-pointer shrink-0"
                >
                  <Send size={14} />
                </button>
              </form>
            </div>
          )}

          {/* Profile & Addresses Card */}
          <div className="bg-white border border-amber-100 rounded-3xl p-5 shadow-sm space-y-5">
            <h3 className="font-serif font-bold text-sm text-amber-950 flex items-center gap-1.5 border-b border-amber-100 pb-2">
              <MapPin size={16} className="text-pink-600" /> {t("dash_saved_addresses")}
            </h3>

            {/* Address List */}
            <div className="space-y-2">
              {addresses.length === 0 ? (
                <p className="text-[11px] text-amber-900/50 italic py-2 text-center">{t("dash_no_addresses")}</p>
              ) : (
                addresses.map((addr, idx) => (
                  <div key={idx} className="p-3 border border-amber-100/60 rounded-xl text-xs flex justify-between items-center group bg-amber-50/20 hover:bg-amber-50/50">
                    <span className="text-amber-950 truncate pr-3">{addr}</span>
                    <button
                      onClick={() => handleRemoveAddress(idx)}
                      className="text-red-500 hover:text-red-600 opacity-80 hover:opacity-100 transition-opacity p-1 hover:bg-red-50 rounded-md cursor-pointer shrink-0"
                      title={t("dash_delete_addr")}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Add Address Form */}
            <div className="space-y-2 pt-2 border-t border-amber-100/50">
              <span className="text-xs font-semibold text-amber-950 block">{t("dash_save_new_dest")}</span>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  placeholder={isNl ? "Bijv. Prins Hendrikkade 25, Amsterdam" : "456 Sugarplum Dr, Cookie Town"}
                  className="flex-1 px-3 py-2 text-xs bg-amber-50/20 border border-amber-200 focus:border-pink-300 focus:outline-none rounded-xl text-amber-950"
                />
                <button
                  onClick={handleAddAddress}
                  className="px-3 py-2 bg-amber-950 hover:bg-amber-900 text-white rounded-xl text-xs font-semibold cursor-pointer shrink-0"
                >
                  {t("dash_save_btn")}
                </button>
              </div>
            </div>
          </div>

          {/* Privacy Security Checklist */}
          <div className="bg-amber-100/25 border border-amber-200 p-4 rounded-3xl space-y-2.5">
            <h4 className="text-xs font-serif font-bold text-amber-950 flex items-center gap-1">
              <ShieldCheck size={14} className="text-pink-600" /> {t("dash_privacy_title")}
            </h4>
            <p className="text-[10px] text-amber-900/70 leading-relaxed">
              {t("dash_privacy_desc")}
            </p>
          </div>

        </div>

      </div>

      {/* Reviews Modal Popup */}
      {reviewingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs">
          <div className="relative w-full max-w-md bg-amber-50 border-2 border-amber-100 rounded-3xl shadow-2xl p-6">
            <button
              onClick={() => setReviewingProduct(null)}
              className="absolute top-4 right-4 p-1 text-amber-900/60 hover:text-amber-950 hover:bg-amber-100 rounded-full transition-colors"
            >
              <X size={18} />
            </button>
            
            <div className="space-y-4">
              <div className="text-center">
                <span className="text-3xl">⭐️</span>
                <h4 className="font-serif font-bold text-lg text-amber-950 mt-1">{isNl ? "Beoordeel" : "Review"} {reviewingProduct.name}</h4>
                <p className="text-[11px] text-amber-900/60 mt-1">{isNl ? "Hoe vond u deze taart? Uw feedback helpt onze bakkers!" : "How did you enjoy this cake? Your feedback helps our baking staff!"}</p>
              </div>

              {reviewError && <p className="text-xs text-red-600 bg-red-50 p-2 rounded-lg font-semibold border border-red-200 text-center">{reviewError}</p>}
              {reviewSuccess && <p className="text-xs text-green-700 bg-green-50 p-2 rounded-lg font-semibold border border-green-200 text-center">{reviewSuccess}</p>}

              <form onSubmit={handleReviewSubmitInDashboard} className="space-y-4">
                <div className="flex items-center justify-center gap-2">
                  <span className="text-xs font-semibold text-amber-950">{isNl ? "Uw beoordeling:" : "Your Star Rating:"}</span>
                  <div className="flex gap-1 text-yellow-500">
                    {[1, 2, 3, 4, 5].map((stars) => (
                      <button
                        key={stars}
                        type="button"
                        onClick={() => setReviewRating(stars)}
                        className="focus:outline-none cursor-pointer"
                      >
                        <Star size={20} className={stars <= reviewRating ? "fill-current" : "text-amber-200"} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-amber-900/60">{isNl ? "Uw recensiebericht" : "Your Review Message"}</label>
                  <textarea
                    rows={4}
                    required
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    placeholder="e.g. This was the highlight of the birthday party! Incredibly moist sponge and lovely buttercream icing."
                    className="w-full px-3 py-2 text-xs bg-white border border-amber-200 focus:border-pink-300 focus:outline-none focus:ring-1 focus:ring-pink-300 rounded-xl text-amber-950"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-xl transition-colors cursor-pointer text-xs"
                >
                  {isNl ? "Recensie versturen" : "Submit Review"}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
