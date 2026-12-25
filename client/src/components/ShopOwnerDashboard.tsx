import React, { useState, useEffect } from "react";
import {
  ShoppingBag, Clock, CheckCircle, ChefHat, Truck, XCircle,
  Package, RefreshCw, ToggleLeft, ToggleRight, MapPin, Save, Settings
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { Order, Product } from "../types";

interface ShopOwnerDashboardProps {
  products: Product[];
  onRefreshProducts: () => void;
  onOpenAdvanced: () => void;
}

const STATUS_COLORS: Record<string, string> = {
  Received: "bg-blue-100 text-blue-800 border-blue-200",
  Baking: "bg-amber-100 text-amber-800 border-amber-200",
  Ready: "bg-green-100 text-green-800 border-green-200",
  Delivered: "bg-teal-100 text-teal-800 border-teal-200",
  Completed: "bg-purple-100 text-purple-800 border-purple-200",
  Cancelled: "bg-red-100 text-red-800 border-red-200",
};

const STATUS_ICONS: Record<string, React.ReactNode> = {
  Received: <Package size={12} />,
  Baking: <ChefHat size={12} />,
  Ready: <CheckCircle size={12} />,
  Delivered: <Truck size={12} />,
  Completed: <CheckCircle size={12} />,
  Cancelled: <XCircle size={12} />,
};

const STATUSES = ["Received", "Baking", "Ready", "Delivered", "Completed", "Cancelled"];

export default function ShopOwnerDashboard({ products, onRefreshProducts, onOpenAdvanced }: ShopOwnerDashboardProps) {
  const { t } = useLanguage();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"today" | "all" | "products" | "zones">("today");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Delivery zone management
  const [zones, setZones] = useState<{ name: string; lat: number; lng: number; radiusKm: number }[]>([]);
  const [saveZonesLoading, setSaveZonesLoading] = useState(false);
  const [zonesSaved, setZonesSaved] = useState(false);

  const token = localStorage.getItem("sweet_delight_token");

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/orders", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setOrders(data);
    } catch (e) {
      console.error("Failed to load orders", e);
    } finally {
      setLoading(false);
    }
  };

  const fetchZones = async () => {
    try {
      const res = await fetch("/api/delivery-zones");
      const data = await res.json();
      setZones(data.zones || []);
    } catch {
      setZones([
        { name: "Amsterdam", lat: 52.3676, lng: 4.9041, radiusKm: 15 },
        { name: "Utrecht", lat: 52.0907, lng: 5.1214, radiusKm: 12 },
        { name: "Rotterdam", lat: 51.9244, lng: 4.4777, radiusKm: 12 },
      ]);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchZones();
  }, []);

  const handleStatusChange = async (orderId: string, status: string) => {
    setUpdatingId(orderId);
    try {
      await fetch(`/api/orders/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      await fetchOrders();
    } catch (e) {
      console.error("Status update failed", e);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleToggleAvailability = async (productId: string, available: boolean) => {
    try {
      await fetch(`/api/products/${productId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ available: !available }),
      });
      onRefreshProducts();
    } catch (e) {
      console.error("Toggle availability failed", e);
    }
  };

  const handleSaveZones = async () => {
    setSaveZonesLoading(true);
    try {
      await fetch("/api/delivery-zones", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ zones }),
      });
      setZonesSaved(true);
      setTimeout(() => setZonesSaved(false), 2500);
    } catch (e) {
      console.error("Failed to save zones", e);
    } finally {
      setSaveZonesLoading(false);
    }
  };

  const handleZoneChange = (idx: number, field: string, value: string | number) => {
    setZones((prev) =>
      prev.map((z, i) => (i === idx ? { ...z, [field]: value } : z))
    );
  };

  const todayStr = new Date().toISOString().split("T")[0];
  const todayOrders = orders.filter((o) => o.createdAt.startsWith(todayStr));
  const activeOrders = orders.filter((o) => !["Completed", "Cancelled"].includes(o.status));

  const displayedOrders = activeTab === "today" ? todayOrders : orders;

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-amber-950">{t("shop_dashboard_title")}</h1>
          <p className="text-sm text-amber-700">Namaste Cake — Shop Owner View</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => { setLoading(true); fetchOrders(); }}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-amber-100 hover:bg-amber-200 border border-amber-200 text-amber-900 rounded-xl transition-colors cursor-pointer"
          >
            <RefreshCw size={13} /> Refresh
          </button>
          <button
            onClick={onOpenAdvanced}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-purple-100 hover:bg-purple-200 border border-purple-200 text-purple-900 rounded-xl transition-colors cursor-pointer"
          >
            <Settings size={13} /> {t("shop_advanced")}
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Today's Orders", value: todayOrders.length, color: "pink", icon: <ShoppingBag size={18} /> },
          { label: "Active Orders", value: activeOrders.length, color: "amber", icon: <Clock size={18} /> },
          { label: "Total Orders", value: orders.length, color: "purple", icon: <Package size={18} /> },
          { label: "Products", value: products.length, color: "teal", icon: <ChefHat size={18} /> },
        ].map(({ label, value, color, icon }) => (
          <div key={label} className={`p-4 bg-${color}-50 border border-${color}-100 rounded-2xl`}>
            <div className={`text-${color}-600 mb-1`}>{icon}</div>
            <div className={`text-2xl font-serif font-bold text-${color}-900`}>{value}</div>
            <div className={`text-xs text-${color}-700 font-medium`}>{label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-amber-100/40 border border-amber-100 rounded-2xl p-1 flex-wrap">
        {(["today", "all", "products", "zones"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 min-w-[80px] py-2 px-3 text-xs font-semibold rounded-xl transition-colors cursor-pointer ${
              activeTab === tab ? "bg-white text-pink-700 shadow-sm" : "text-amber-900 hover:bg-amber-50"
            }`}
          >
            {tab === "today" && t("shop_today_orders")}
            {tab === "all" && t("shop_all_orders")}
            {tab === "products" && "Products"}
            {tab === "zones" && t("shop_delivery_zones")}
          </button>
        ))}
      </div>

      {/* Orders Tab */}
      {(activeTab === "today" || activeTab === "all") && (
        <div className="space-y-3">
          {loading ? (
            <div className="text-center py-8 text-amber-600">
              <RefreshCw size={24} className="animate-spin mx-auto mb-2" />
              <p className="text-sm">Loading orders...</p>
            </div>
          ) : displayedOrders.length === 0 ? (
            <div className="text-center py-12 bg-white border border-amber-100 rounded-2xl">
              <ShoppingBag size={32} className="text-amber-300 mx-auto mb-2" />
              <p className="text-sm text-amber-700 font-medium">
                {activeTab === "today" ? "No orders today yet." : "No orders found."}
              </p>
            </div>
          ) : (
            displayedOrders.map((order) => (
              <div key={order.id} className="bg-white border border-amber-100 rounded-2xl p-4 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-mono font-bold text-amber-950 text-sm">{order.id}</span>
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${STATUS_COLORS[order.status]}`}>
                        {STATUS_ICONS[order.status]} {order.status}
                      </span>
                    </div>
                    <p className="text-xs text-amber-700">{order.customerName} · {order.customerPhone}</p>
                    <p className="text-[11px] text-amber-600 capitalize">
                      {order.deliveryType} · {new Date(order.deliveryDateTime).toLocaleString()}
                    </p>
                    {order.deliveryAddress && (
                      <p className="text-[11px] text-amber-500 flex items-center gap-1 mt-0.5">
                        <MapPin size={10} /> {order.deliveryAddress}
                      </p>
                    )}
                  </div>
                  <span className="font-serif font-bold text-pink-600 text-lg">${order.totalPrice.toFixed(2)}</span>
                </div>

                {/* Items */}
                <div className="mb-3 space-y-1">
                  {order.items.map((item, i) => (
                    <div key={i} className="text-xs text-amber-800 flex justify-between">
                      <span>{item.quantity}× {item.name}</span>
                      <span className="font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                {/* Status Update */}
                <div>
                  <p className="text-[10px] text-amber-600 font-semibold mb-1.5 uppercase tracking-wide">Update Status</p>
                  <div className="flex flex-wrap gap-1.5">
                    {STATUSES.map((s) => (
                      <button
                        key={s}
                        onClick={() => handleStatusChange(order.id, s)}
                        disabled={order.status === s || updatingId === order.id}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                          order.status === s
                            ? STATUS_COLORS[s] + " font-bold"
                            : "bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100"
                        }`}
                      >
                        {updatingId === order.id && order.status !== s ? "..." : s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Products Availability Tab */}
      {activeTab === "products" && (
        <div className="space-y-2">
          {products.map((product) => (
            <div key={product.id} className="bg-white border border-amber-100 rounded-2xl p-3 flex items-center gap-3">
              <img src={product.image} alt={product.name} className="w-12 h-12 rounded-xl object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-amber-950 truncate">{product.name}</p>
                <p className="text-xs text-amber-600">{product.category} · €{product.price.toFixed(2)}</p>
              </div>
              <button
                onClick={() => handleToggleAvailability(product.id, product.available)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  product.available !== false
                    ? "bg-green-50 border-green-200 text-green-800 hover:bg-green-100"
                    : "bg-red-50 border-red-200 text-red-800 hover:bg-red-100"
                }`}
                title="Click to toggle In Stock / Sold Out"
              >
                {product.available !== false ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                {product.available !== false ? "In Stock" : "Sold Out (Red Banner)"}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Delivery Zones Tab */}
      {activeTab === "zones" && (
        <div className="bg-white border border-amber-100 rounded-2xl p-5 space-y-4">
          <div>
            <h3 className="font-serif font-bold text-amber-950 mb-1">{t("shop_delivery_zones")}</h3>
            <p className="text-xs text-amber-600">
              Configure the 3 cities where Namaste Cake delivers. Set the city name, GPS coordinates, and service radius.
            </p>
          </div>

          {zones.map((zone, idx) => (
            <div key={idx} className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-3">
              <p className="text-xs font-bold text-amber-900 uppercase tracking-wide">{t("shop_city_label")} {idx + 1}</p>
              <div className="grid grid-cols-2 gap-2">
                <div className="col-span-2">
                  <label className="block text-[11px] text-amber-700 font-semibold mb-1">City Name</label>
                  <input
                    type="text"
                    value={zone.name}
                    onChange={(e) => handleZoneChange(idx, "name", e.target.value)}
                    placeholder={t("shop_city_placeholder")}
                    className="w-full px-3 py-2 text-xs border border-amber-300 rounded-xl bg-white focus:outline-none focus:border-pink-400 text-amber-950 font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-amber-700 font-semibold mb-1">Latitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={zone.lat}
                    onChange={(e) => handleZoneChange(idx, "lat", parseFloat(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-amber-300 rounded-xl bg-white focus:outline-none focus:border-pink-400 text-amber-950"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-amber-700 font-semibold mb-1">Longitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={zone.lng}
                    onChange={(e) => handleZoneChange(idx, "lng", parseFloat(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-amber-300 rounded-xl bg-white focus:outline-none focus:border-pink-400 text-amber-950"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[11px] text-amber-700 font-semibold mb-1">
                    Service Radius (km): <strong>{zone.radiusKm} km</strong>
                  </label>
                  <input
                    type="range"
                    min={5}
                    max={50}
                    value={zone.radiusKm}
                    onChange={(e) => handleZoneChange(idx, "radiusKm", parseInt(e.target.value))}
                    className="w-full accent-pink-600"
                  />
                </div>
              </div>
            </div>
          ))}

          <button
            onClick={handleSaveZones}
            disabled={saveZonesLoading}
            className={`w-full py-3 flex items-center justify-center gap-2 text-sm font-bold rounded-xl transition-colors cursor-pointer ${
              zonesSaved
                ? "bg-green-600 text-white"
                : "bg-pink-600 hover:bg-pink-700 text-white"
            }`}
          >
            <Save size={15} />
            {zonesSaved ? "✓ Cities Saved!" : (saveZonesLoading ? "Saving..." : t("shop_save_zones"))}
          </button>
        </div>
      )}
    </div>
  );
}
