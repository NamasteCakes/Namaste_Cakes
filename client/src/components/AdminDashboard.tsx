import React, { useState, useEffect } from "react";
import { ShieldAlert, BarChart3, Cake, Palette, Tag, Settings, Users, Plus, Edit2, Trash2, Check, RefreshCw, X, AlertCircle, MessageSquare, Star } from "lucide-react";
import { Product, Coupon, User, CustomCakeOptions, HomepageContent, RestockRequest, OrderStatus } from "../types";

interface AdminDashboardProps {
  products: Product[];
  onRefreshProducts: () => void;
  customOptions: CustomCakeOptions;
  onRefreshCustomOptions: () => void;
  homepageContent: HomepageContent;
  onRefreshHomepage: () => void;
}

interface AnalyticsData {
  totalSales: number;
  todaySales: number;
  totalOrdersCount: number;
  todayOrdersCount: number;
  ratio: { custom: number; standard: number };
  categorySales: Record<string, number>;
  statusCounts: Record<string, number>;
}

export default function AdminDashboard({
  products,
  onRefreshProducts,
  customOptions,
  onRefreshCustomOptions,
  homepageContent,
  onRefreshHomepage,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<"analytics" | "products" | "customizer" | "coupons" | "homepage" | "users" | "reviews">("analytics");
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [restockRequests, setRestockRequests] = useState<RestockRequest[]>([]);
  const [loading, setLoading] = useState(true);

  // CRUD Product Form States
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [prodName, setProdName] = useState("");
  const [prodDesc, setProdDesc] = useState("");
  const [prodPrice, setProdPrice] = useState(30.0);
  const [prodImage, setProdImage] = useState("");
  const [prodCategory, setProdCategory] = useState("Signature");
  const [prodFlavors, setProdFlavors] = useState("Vanilla Bean, Chocolate, Red Velvet");
  const [prodSizes, setProdSizes] = useState("6 inch (serves 8-10), 8 inch (serves 12-16)");
  const [prodAllergens, setProdAllergens] = useState("Wheat/Gluten, Dairy, Eggs");

  // Coupons form states
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(10);

  // Staff registration states
  const [staffName, setStaffName] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffPassword, setStaffPassword] = useState("");
  const [staffSuccess, setStaffSuccess] = useState("");

  const [reviewActionLoading, setReviewActionLoading] = useState(false);

  const handleModerateReview = async (productId: string, reviewId: string, approved: boolean) => {
    setReviewActionLoading(true);
    try {
      const token = localStorage.getItem("sweet_delight_token");
      const res = await fetch(`/api/products/${productId}/reviews/${reviewId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ approved })
      });
      if (!res.ok) throw new Error("Failed to update review status");
      
      onRefreshProducts(); // Refresh products to update UI
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setReviewActionLoading(false);
    }
  };

  const handleDeleteReview = async (productId: string, reviewId: string) => {
    if (!window.confirm("Are you sure you want to permanently delete this customer review?")) return;
    setReviewActionLoading(true);
    try {
      const token = localStorage.getItem("sweet_delight_token");
      const res = await fetch(`/api/products/${productId}/reviews/${reviewId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error("Failed to delete review");
      
      onRefreshProducts(); // Refresh products to update UI
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setReviewActionLoading(false);
    }
  };

  const allReviews = products.flatMap(p => 
    (p.reviews || []).map(r => ({
      ...r,
      productName: p.name,
      productId: p.id
    }))
  );

  // Homepage CMS states
  const [homeTitle, setHomeTitle] = useState(homepageContent.heroTitle);
  const [homeSubtitle, setHomeSubtitle] = useState(homepageContent.heroSubtitle);
  const [homeTagline, setHomeTagline] = useState(homepageContent.heroTagline);
  const [homeImage, setHomeImage] = useState(homepageContent.heroImage);
  const [homeAbout, setHomeAbout] = useState(homepageContent.aboutText);
  const [cmsSuccess, setCmsSuccess] = useState("");

  // Customizer rules states
  const [customRules, setCustomRules] = useState<CustomCakeOptions>(customOptions);
  const [rulesSuccess, setRulesSuccess] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("sweet_delight_token");
      
      // Fetch Reports
      const reportsRes = await fetch("/api/admin/reports", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (reportsRes.ok) {
        const repData = await reportsRes.json();
        setAnalytics(repData);
      }

      // Fetch Users
      const usersRes = await fetch("/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (usersRes.ok) {
        const uData = await usersRes.json();
        setUsers(uData);
      }

      // Fetch Coupons
      const couponsRes = await fetch("/api/coupons", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (couponsRes.ok) {
        const cData = await couponsRes.json();
        setCoupons(cData);
      }

      // Fetch Stock Alerts / restock requests
      const stockRes = await fetch("/api/inventory", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (stockRes.ok) {
        const sData = await stockRes.json();
        setRestockRequests(sData.restockRequests);
      }

    } catch (error) {
      console.error("Admin Load Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Handle Product CRUD submits
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("sweet_delight_token");

    const payload = {
      name: prodName,
      description: prodDesc,
      price: Number(prodPrice),
      image: prodImage || "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80",
      category: prodCategory,
      flavors: prodFlavors.split(",").map(f => f.trim()).filter(Boolean),
      sizes: prodSizes.split(",").map(s => s.trim()).filter(Boolean),
      allergens: prodAllergens.split(",").map(a => a.trim()).filter(Boolean),
    };

    try {
      let res;
      if (editingProduct) {
        res = await fetch(`/api/products/${editingProduct.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch("/api/products", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) throw new Error("Product submit failed");
      
      onRefreshProducts();
      setEditingProduct(null);
      setIsAddingProduct(false);
      
      // Reset forms
      setProdName("");
      setProdDesc("");
      setProdPrice(30.0);
      setProdImage("");
      setProdFlavors("Vanilla Bean, Chocolate, Red Velvet");
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleEditClick = (p: Product) => {
    setEditingProduct(p);
    setIsAddingProduct(true);
    setProdName(p.name);
    setProdDesc(p.description);
    setProdPrice(p.price);
    setProdImage(p.image);
    setProdCategory(p.category);
    setProdFlavors(p.flavors.join(", "));
    setProdSizes(p.sizes.join(", "));
    setProdAllergens(p.allergens.join(", "));
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      const token = localStorage.getItem("sweet_delight_token");
      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to delete product");
      onRefreshProducts();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Coupons CRUD
  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode) return;

    try {
      const token = localStorage.getItem("sweet_delight_token");
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ code: couponCode, discountPercent: couponDiscount }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create coupon");

      setCoupons((prev) => [...prev, data]);
      setCouponCode("");
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleToggleCoupon = async (id: string, active: boolean) => {
    try {
      const token = localStorage.getItem("sweet_delight_token");
      const res = await fetch(`/api/coupons/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ active }),
      });
      if (!res.ok) throw new Error("Failed to toggle coupon");
      const updated = await res.json();
      setCoupons((prev) => prev.map((c) => (c.id === id ? updated : c)));
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Onboard Staff Account
  const handleOnboardStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setStaffSuccess("");

    try {
      const token = localStorage.getItem("sweet_delight_token");
      const res = await fetch("/api/admin/users/staff", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: staffName, email: staffEmail, password: staffPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Onboarding failed");

      setStaffSuccess(`Staff member ${data.name} onboarded successfully!`);
      setStaffName("");
      setStaffEmail("");
      setStaffPassword("");
      loadData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Approve restock requests
  const handleCompleteRestock = async (reqId: string) => {
    try {
      const token = localStorage.getItem("sweet_delight_token");
      const res = await fetch(`/api/inventory/restock/${reqId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "Completed" }),
      });
      if (!res.ok) throw new Error("Approval failed");
      
      setRestockRequests((prev) => prev.map((r) => (r.id === reqId ? { ...r, status: "Completed" } : r)));
      loadData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Homepage CMS Submit
  const handleCmsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCmsSuccess("");

    try {
      const token = localStorage.getItem("sweet_delight_token");
      const res = await fetch("/api/homepage", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          heroTitle: homeTitle,
          heroSubtitle: homeSubtitle,
          heroTagline: homeTagline,
          heroImage: homeImage,
          aboutText: homeAbout,
        }),
      });
      if (!res.ok) throw new Error("CMS update failed");
      setCmsSuccess("Homepage content updated successfully without code modifications!");
      onRefreshHomepage();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Customizer rules submit
  const handleRulesSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRulesSuccess("");

    try {
      const token = localStorage.getItem("sweet_delight_token");
      const res = await fetch("/api/custom-options", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(customRules),
      });
      if (!res.ok) throw new Error("Options update failed");
      setRulesSuccess("Customizer pricing rules and sizing bounds successfully saved!");
      onRefreshCustomOptions();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Admin Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-purple-950 p-6 rounded-3xl text-purple-50">
        <div>
          <span className="text-[10px] font-mono tracking-widest text-pink-300 uppercase font-bold block">🛡️ Master control panel</span>
          <h2 className="text-2xl font-serif font-bold mt-1">Bakery Administration</h2>
          <p className="text-xs text-purple-100/70 mt-1">Control homepage text content, onboard kitchen staff, adjust custom pricing, and review finance reports.</p>
        </div>
        <button
          onClick={loadData}
          className="flex items-center gap-1.5 px-4 py-2 bg-purple-900 border border-purple-800 rounded-xl hover:bg-purple-800 transition-colors cursor-pointer text-xs font-semibold shrink-0"
        >
          <RefreshCw size={14} /> Reload Analytics
        </button>
      </div>

      {/* Admin Navigation Rails */}
      <div className="flex gap-1 overflow-x-auto p-1 bg-purple-100/30 border border-purple-100/50 rounded-xl whitespace-nowrap scrollbar-none">
        {[
          { id: "analytics", label: "Financial Reports", icon: BarChart3 },
          { id: "products", label: "Manage Products", icon: Cake },
          { id: "customizer", label: "Cake Builder Rules", icon: Palette },
          { id: "coupons", label: "Promo Coupons", icon: Tag },
          { id: "homepage", label: "Homepage CMS", icon: Settings },
          { id: "users", label: "Staff & Users", icon: Users },
          { id: "reviews", label: "Moderate Reviews", icon: MessageSquare },
        ].map((rail) => {
          const Icon = rail.icon;
          return (
            <button
              key={rail.id}
              onClick={() => setActiveTab(rail.id as any)}
              className={`flex-1 py-2.5 px-4 rounded-lg text-xs font-semibold cursor-pointer transition-colors flex items-center justify-center gap-2 ${
                activeTab === rail.id
                  ? "bg-purple-600 text-white shadow-sm"
                  : "text-purple-950/80 hover:bg-purple-100/30 hover:text-purple-950"
              }`}
            >
              <Icon size={14} />
              {rail.label}
            </button>
          );
        })}
      </div>

      {/* Tab CONTENT containers */}

      {/* 1. FINANCIAL REPORTS & ANALYTICS */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
          {analytics ? (
            <div className="space-y-6">
              
              {/* Financial Bento Box Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                
                <div className="bg-white border border-amber-100 p-5 rounded-3xl shadow-sm text-center">
                  <span className="text-[10px] text-amber-900/50 font-bold uppercase tracking-wider block">Total Store Sales</span>
                  <span className="text-2xl sm:text-3xl font-serif font-bold text-purple-950 block mt-1">${analytics.totalSales.toFixed(2)}</span>
                  <span className="text-[10px] bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-bold mt-1 inline-block">Cumulative</span>
                </div>

                <div className="bg-white border border-amber-100 p-5 rounded-3xl shadow-sm text-center">
                  <span className="text-[10px] text-amber-900/50 font-bold uppercase tracking-wider block">Today's Completed Sales</span>
                  <span className="text-2xl sm:text-3xl font-serif font-bold text-pink-600 block mt-1">${analytics.todaySales.toFixed(2)}</span>
                  <span className="text-[10px] bg-pink-50 text-pink-700 px-2 py-0.5 rounded-full font-bold mt-1 inline-block">Live Today</span>
                </div>

                <div className="bg-white border border-amber-100 p-5 rounded-3xl shadow-sm text-center">
                  <span className="text-[10px] text-amber-900/50 font-bold uppercase tracking-wider block">Total Placed Orders</span>
                  <span className="text-2xl sm:text-3xl font-serif font-bold text-purple-950 block mt-1">{analytics.totalOrdersCount}</span>
                  <span className="text-[10px] text-amber-900/40 mt-1 block font-mono">Standard + Custom</span>
                </div>

                <div className="bg-white border border-amber-100 p-5 rounded-3xl shadow-sm text-center">
                  <span className="text-[10px] text-amber-900/50 font-bold uppercase tracking-wider block">Today's Incoming Orders</span>
                  <span className="text-2xl sm:text-3xl font-serif font-bold text-purple-950 block mt-1">{analytics.todayOrdersCount}</span>
                  <span className="text-[10px] bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full font-bold mt-1 inline-block">Pending action</span>
                </div>

              </div>

              {/* Graphical Performance Insights */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Category sales (Custom SVG Chart) */}
                <div className="bg-white border border-amber-100 p-5 sm:p-6 rounded-3xl shadow-sm space-y-4">
                  <h4 className="font-serif font-bold text-amber-950 text-sm">Revenue share by Category (Bespoke SVG)</h4>
                  <div className="space-y-3 pt-2">
                    {Object.entries(analytics.categorySales).map(([cat, val], idx) => {
                      const valNum = val as number;
                      const percentages = Math.max(5, Math.min(100, (valNum / analytics.totalSales) * 100));
                      const colors = ["bg-pink-500", "bg-purple-600", "bg-amber-500", "bg-blue-500", "bg-green-500"];
                      const activeColor = colors[idx % colors.length];

                      return (
                        <div key={cat} className="space-y-1">
                          <div className="flex justify-between text-xs font-semibold text-amber-950">
                            <span>{cat}</span>
                            <span>${valNum.toFixed(2)} ({percentages.toFixed(0)}%)</span>
                          </div>
                          <div className="w-full h-3 bg-amber-50 rounded-full overflow-hidden">
                            <div className={`h-full ${activeColor} rounded-full transition-all duration-500`} style={{ width: `${percentages}%` }}></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Status queues and low-stock alarms */}
                <div className="bg-white border border-amber-100 p-5 sm:p-6 rounded-3xl shadow-sm space-y-4">
                  <h4 className="font-serif font-bold text-amber-950 text-sm">Kitchen Status Breakdowns & Restocks</h4>
                  
                  <div className="grid grid-cols-2 gap-4 pb-4 border-b border-amber-50">
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-amber-900/50 uppercase block">Cooking States</span>
                      {Object.entries(analytics.statusCounts).slice(0, 3).map(([st, cnt]) => (
                        <div key={st} className="flex justify-between text-xs font-semibold text-amber-950">
                          <span className="text-amber-900/70">{st}</span>
                          <span>{cnt} order(s)</span>
                        </div>
                      ))}
                    </div>
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-amber-900/50 uppercase block">Outbound States</span>
                      {Object.entries(analytics.statusCounts).slice(3).map(([st, cnt]) => (
                        <div key={st} className="flex justify-between text-xs font-semibold text-amber-950">
                          <span className="text-amber-900/70">{st}</span>
                          <span>{cnt} order(s)</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Pending restock approvals logs */}
                  <div className="space-y-2 pt-2">
                    <span className="text-[10px] font-bold text-amber-900/50 uppercase block">Kitchen Restock Approvals ({restockRequests.filter(r => r.status === "Pending").length})</span>
                    {restockRequests.filter(r => r.status === "Pending").length === 0 ? (
                      <p className="text-xs text-amber-900/40 italic py-2">All ingredient depots are fully loaded!</p>
                    ) : (
                      restockRequests.filter(r => r.status === "Pending").map((req) => (
                        <div key={req.id} className="p-2.5 bg-amber-50 border border-amber-100 rounded-xl text-xs flex justify-between items-center">
                          <div>
                            <strong className="text-amber-950 block">{req.itemName} x{req.quantity} {req.unit}</strong>
                            <span className="text-[10px] text-amber-900/60">Requested by: {req.requestedBy}</span>
                          </div>
                          <button
                            onClick={() => handleCompleteRestock(req.id)}
                            className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-[10px] font-bold cursor-pointer transition-colors"
                          >
                            Approve & Stock
                          </button>
                        </div>
                      ))
                    )}
                  </div>

                </div>

              </div>

            </div>
          ) : (
            <p className="text-sm italic text-center py-10 text-amber-900/60">Generating analytical summaries...</p>
          )}
        </div>
      )}

      {/* 2. CATALOG PRODUCTS CRUD */}
      {activeTab === "products" && (
        <div className="space-y-6">
          
          <div className="flex justify-between items-center">
            <h3 className="font-serif font-bold text-lg text-amber-950">Bakery Product Catalog ({products.length})</h3>
            <button
              onClick={() => {
                setEditingProduct(null);
                setIsAddingProduct(true);
                setProdName("");
                setProdDesc("");
                setProdPrice(35.00);
                setProdImage("");
              }}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow"
            >
              <Plus size={14} /> Add New Bake
            </button>
          </div>

          {/* Catalog items table */}
          {!isAddingProduct ? (
            <div className="bg-white border border-amber-100 rounded-3xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-amber-50 text-[10px] text-amber-900/60 uppercase font-semibold border-b border-amber-100">
                    <tr>
                      <th className="px-4 py-3">Cake Item</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Base Price</th>
                      <th className="px-4 py-3">Allergens</th>
                      <th className="px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-amber-100">
                    {products.map((p) => (
                      <tr key={p.id} className="hover:bg-amber-50/20">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <img src={p.image} alt={p.name} className="w-10 h-10 object-cover rounded-lg shrink-0 border border-amber-200" />
                            <div>
                              <strong className="text-amber-950 block">{p.name}</strong>
                              <span className="text-[10px] text-amber-900/50 truncate max-w-[200px] block">{p.description}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className="bg-pink-50 text-pink-700 px-2 py-0.5 rounded-full font-semibold">{p.category}</span>
                        </td>
                        <td className="px-4 py-4 font-bold text-amber-950">${p.price.toFixed(2)}</td>
                        <td className="px-4 py-4 text-amber-900/60">{p.allergens.join(", ") || "None"}</td>
                        <td className="px-4 py-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEditClick(p)}
                              className="p-1.5 text-purple-700 hover:bg-purple-50 rounded-lg cursor-pointer"
                              title="Edit"
                            >
                              <Edit2 size={14} />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p.id)}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            // Add/Edit Product Form Card
            <div className="bg-white border border-amber-100 rounded-3xl p-5 sm:p-6 shadow-sm">
              <div className="flex justify-between items-center border-b border-amber-100 pb-3 mb-4">
                <h4 className="font-serif font-bold text-base text-amber-950">{editingProduct ? "Edit Existing Cake Product" : "Add Brand New Bakery Delight"}</h4>
                <button
                  onClick={() => setIsAddingProduct(false)}
                  className="p-1 text-amber-900 hover:bg-amber-50 rounded-full"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleProductSubmit} className="space-y-4 text-xs">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-amber-900/60 font-semibold mb-1">Cake Product Name</label>
                    <input
                      type="text"
                      required
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      placeholder="e.g. Classic Red Velvet Delights"
                      className="w-full px-3 py-2.5 bg-amber-50/20 border border-amber-200 focus:border-pink-300 rounded-xl text-amber-950 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-amber-900/60 font-semibold mb-1">Category Group</label>
                    <select
                      value={prodCategory}
                      onChange={(e) => setProdCategory(e.target.value)}
                      className="w-full bg-amber-50/20 border border-amber-200 py-2.5 px-3 rounded-xl font-semibold"
                    >
                      <option value="Signature">Signature</option>
                      <option value="Wedding">Wedding</option>
                      <option value="Birthday">Birthday</option>
                      <option value="Vegan & Gluten-Free">Vegan & Gluten-Free</option>
                      <option value="Cupcakes">Cupcakes</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-amber-900/60 font-semibold mb-1">Product Description</label>
                  <textarea
                    required
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    rows={2}
                    placeholder="Describe the layers, sponge moisture, and frosting ingredients..."
                    className="w-full px-3 py-2 bg-amber-50/20 border border-amber-200 focus:border-pink-300 rounded-xl text-amber-950"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-amber-900/60 font-semibold mb-1">Base Cost ($)</label>
                    <input
                      type="number"
                      required
                      value={prodPrice}
                      onChange={(e) => setProdPrice(Number(e.target.value))}
                      className="w-full px-3 py-2.5 bg-amber-50/20 border border-amber-200 focus:border-pink-300 rounded-xl text-amber-950"
                    />
                  </div>
                  <div>
                    <label className="block text-amber-900/60 font-semibold mb-1">High-Quality Product Image URL</label>
                    <input
                      type="text"
                      value={prodImage}
                      onChange={(e) => setProdImage(e.target.value)}
                      placeholder="https://images.unsplash.com/photo-..."
                      className="w-full px-3 py-2.5 bg-amber-50/20 border border-amber-200 focus:border-pink-300 rounded-xl text-amber-950"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-amber-100/65">
                  <div>
                    <label className="block text-amber-900/60 font-semibold mb-1">Flavors (Comma-separated)</label>
                    <input
                      type="text"
                      value={prodFlavors}
                      onChange={(e) => setProdFlavors(e.target.value)}
                      className="w-full px-3 py-2 bg-amber-50/20 border border-amber-200 focus:border-pink-300 rounded-xl text-amber-950"
                    />
                  </div>
                  <div>
                    <label className="block text-amber-900/60 font-semibold mb-1">Sizes (Comma-separated)</label>
                    <input
                      type="text"
                      value={prodSizes}
                      onChange={(e) => setProdSizes(e.target.value)}
                      className="w-full px-3 py-2 bg-amber-50/20 border border-amber-200 focus:border-pink-300 rounded-xl text-amber-950"
                    />
                  </div>
                  <div>
                    <label className="block text-amber-900/60 font-semibold mb-1">Allergens (Comma-separated)</label>
                    <input
                      type="text"
                      value={prodAllergens}
                      onChange={(e) => setProdAllergens(e.target.value)}
                      className="w-full px-3 py-2 bg-amber-50/20 border border-amber-200 focus:border-pink-300 rounded-xl text-amber-950"
                    />
                  </div>
                </div>

                <div className="flex gap-2.5 pt-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setIsAddingProduct(false)}
                    className="px-4 py-2.5 border border-amber-200 hover:bg-amber-100 text-amber-950 rounded-xl font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold cursor-pointer"
                  >
                    {editingProduct ? "Save Changes" : "Publish Product"}
                  </button>
                </div>

              </form>
            </div>
          )}

        </div>
      )}

      {/* 3. CUSTOMIZER PRICING RULES */}
      {activeTab === "customizer" && (
        <div className="bg-white border border-amber-100 rounded-3xl p-5 sm:p-6 shadow-sm space-y-6">
          <div className="border-b border-amber-100 pb-3">
            <h3 className="font-serif font-bold text-lg text-amber-950">Custom Cake Builder Options & Pricing Bounds</h3>
            <p className="text-xs text-amber-900/60 mt-0.5">Adjust multipliers, shapes, and base values of materials editable without code touch.</p>
          </div>

          {rulesSuccess && (
            <p className="text-xs text-green-700 bg-green-50 border border-green-200 p-2.5 rounded-xl font-semibold">
              {rulesSuccess}
            </p>
          )}

          <form onSubmit={handleRulesSubmit} className="space-y-6 text-xs">
            
            {/* Tiers Multipliers Grid */}
            <div className="space-y-3">
              <span className="font-bold text-amber-950 block text-sm">Tier Volume Multipliers</span>
              <div className="grid grid-cols-3 gap-4">
                {customRules.tiers.map((t, index) => (
                  <div key={t.count} className="p-3 bg-amber-50/30 border border-amber-200 rounded-xl space-y-1">
                    <span className="font-bold block text-amber-950">Tier {t.count}</span>
                    <input
                      type="number"
                      step="0.1"
                      value={t.multiplier}
                      onChange={(e) => {
                        const newVal = Number(e.target.value);
                        const updatedTiers = [...customRules.tiers];
                        updatedTiers[index] = { ...updatedTiers[index], multiplier: newVal };
                        setCustomRules(prev => ({ ...prev, tiers: updatedTiers }));
                      }}
                      className="w-full px-2 py-1 bg-white border border-amber-200 focus:outline-none rounded"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Flavors prices */}
            <div className="space-y-3">
              <span className="font-bold text-amber-950 block text-sm">Base Sponge Flavor Surcharges</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {customRules.flavors.map((fl, index) => (
                  <div key={fl.name} className="flex justify-between items-center p-3 bg-amber-50/20 border border-amber-100 rounded-xl gap-2">
                    <span className="font-semibold text-amber-950 truncate max-w-[150px]">{fl.name}</span>
                    <div className="flex items-center gap-1">
                      <span className="text-amber-900/50">$</span>
                      <input
                        type="number"
                        value={fl.price}
                        onChange={(e) => {
                          const newVal = Number(e.target.value);
                          const updated = [...customRules.flavors];
                          updated[index] = { ...updated[index], price: newVal };
                          setCustomRules(prev => ({ ...prev, flavors: updated }));
                        }}
                        className="w-16 px-2 py-1 bg-white border border-amber-200 rounded text-center font-bold"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Toppings prices */}
            <div className="space-y-3">
              <span className="font-bold text-amber-950 block text-sm">Premium Finish Toppings Prices</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {customRules.toppings.map((top, index) => (
                  <div key={top.name} className="flex justify-between items-center p-3 bg-amber-50/20 border border-amber-100 rounded-xl gap-2">
                    <span className="font-semibold text-amber-950 truncate max-w-[150px]">{top.name}</span>
                    <div className="flex items-center gap-1">
                      <span className="text-amber-900/50">$</span>
                      <input
                        type="number"
                        value={top.price}
                        onChange={(e) => {
                          const newVal = Number(e.target.value);
                          const updated = [...customRules.toppings];
                          updated[index] = { ...updated[index], price: newVal };
                          setCustomRules(prev => ({ ...prev, toppings: updated }));
                        }}
                        className="w-16 px-2 py-1 bg-white border border-amber-200 rounded text-center font-bold"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl cursor-pointer"
            >
              Save Configuration Rules
            </button>

          </form>
        </div>
      )}

      {/* 4. PROMO COUPONS MANAGER */}
      {activeTab === "coupons" && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          
          {/* Coupon creator list */}
          <div className="md:col-span-7 bg-white border border-amber-100 p-5 rounded-3xl shadow-sm space-y-4">
            <h3 className="font-serif font-bold text-amber-950 text-base">Store Discount Coupons</h3>
            <div className="overflow-x-auto whitespace-nowrap">
              <table className="w-full text-xs text-left">
                <thead className="bg-amber-50/50 text-[10px] text-amber-900/60 uppercase font-semibold">
                  <tr>
                    <th className="px-3 py-2">Coupon Code</th>
                    <th className="px-3 py-2">Percentage Off</th>
                    <th className="px-3 py-2">Active Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-50">
                  {coupons.map((c) => (
                    <tr key={c.id}>
                      <td className="px-3 py-3 font-mono font-bold text-purple-700">{c.code}</td>
                      <td className="px-3 py-3 font-semibold text-amber-950">{c.discountPercent}% Off</td>
                      <td className="px-3 py-3">
                        <button
                          onClick={() => handleToggleCoupon(c.id, !c.active)}
                          className={`px-3 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-colors ${
                            c.active ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                          }`}
                        >
                          {c.active ? "Enabled" : "Disabled"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* New Coupon form */}
          <div className="md:col-span-5 bg-white border border-amber-100 p-5 rounded-3xl shadow-sm space-y-4">
            <h4 className="font-serif font-semibold text-amber-950">Create Promo Code</h4>
            <form onSubmit={handleAddCoupon} className="space-y-4 text-xs">
              <div>
                <label className="block text-amber-900/60 font-semibold mb-1">Coupon Text Code</label>
                <input
                  type="text"
                  required
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="e.g. FLASH25"
                  className="w-full px-3 py-2.5 bg-amber-50/20 border border-amber-200 focus:border-pink-300 rounded-xl text-amber-950 font-bold"
                />
              </div>
              <div>
                <label className="block text-amber-900/60 font-semibold mb-1">Discount percentage (%)</label>
                <input
                  type="number"
                  required
                  min="1"
                  max="90"
                  value={couponDiscount}
                  onChange={(e) => setCouponDiscount(Number(e.target.value))}
                  className="w-full px-3 py-2.5 bg-amber-50/20 border border-amber-200 rounded-xl text-amber-950 font-semibold"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl transition-all shadow cursor-pointer"
              >
                Publish Coupon Code
              </button>
            </form>
          </div>

        </div>
      )}

      {/* 5. HOMEPAGE CONTENT CMS */}
      {activeTab === "homepage" && (
        <div className="bg-white border border-amber-100 rounded-3xl p-5 sm:p-6 shadow-sm space-y-6">
          <div className="border-b border-amber-100 pb-3">
            <h3 className="font-serif font-bold text-lg text-amber-950">Homepage Content CMS Manager</h3>
            <p className="text-xs text-amber-900/60 mt-0.5">Modify hero titles, narrative descriptions, and advertising graphics dynamically without touching code.</p>
          </div>

          {cmsSuccess && (
            <p className="text-xs text-green-700 bg-green-50 border border-green-200 p-2.5 rounded-xl font-semibold">
              {cmsSuccess}
            </p>
          )}

          <form onSubmit={handleCmsSubmit} className="space-y-4 text-xs">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-amber-900/60 font-semibold mb-1">Main Brand Header Title</label>
                <input
                  type="text"
                  required
                  value={homeTitle}
                  onChange={(e) => setHomeTitle(e.target.value)}
                  className="w-full px-3 py-2.5 bg-amber-50/20 border border-amber-200 rounded-xl text-amber-950 font-bold"
                />
              </div>
              <div>
                <label className="block text-amber-900/60 font-semibold mb-1">Hero Callout Tagline</label>
                <input
                  type="text"
                  required
                  value={homeTagline}
                  onChange={(e) => setHomeTagline(e.target.value)}
                  className="w-full px-3 py-2.5 bg-amber-50/20 border border-amber-200 rounded-xl text-amber-950"
                />
              </div>
            </div>

            <div>
              <label className="block text-amber-900/60 font-semibold mb-1">Hero Subtitle Paragraph</label>
              <input
                type="text"
                required
                value={homeSubtitle}
                onChange={(e) => setHomeSubtitle(e.target.value)}
                className="w-full px-3 py-2.5 bg-amber-50/20 border border-amber-200 rounded-xl text-amber-950"
              />
            </div>

            <div>
              <label className="block text-amber-900/60 font-semibold mb-1">Hero Banner Graphic URL</label>
              <input
                type="text"
                required
                value={homeImage}
                onChange={(e) => setHomeImage(e.target.value)}
                className="w-full px-3 py-2.5 bg-amber-50/20 border border-amber-200 rounded-xl text-amber-950"
              />
            </div>

            <div>
              <label className="block text-amber-900/60 font-semibold mb-1">About Story narrative</label>
              <textarea
                required
                value={homeAbout}
                onChange={(e) => setHomeAbout(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 bg-amber-50/20 border border-amber-200 focus:border-pink-300 rounded-xl text-amber-950"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl cursor-pointer"
            >
              Update Homepage Content
            </button>

          </form>
        </div>
      )}

      {/* 6. STAFF & USER ROLE MANAGEMENT */}
      {activeTab === "users" && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          
          {/* Users List */}
          <div className="md:col-span-7 bg-white border border-amber-100 p-5 rounded-3xl shadow-sm space-y-4">
            <h3 className="font-serif font-bold text-amber-950 text-base">Bakery Accounts & Role Logs</h3>
            <div className="overflow-x-auto whitespace-nowrap">
              <table className="w-full text-xs text-left">
                <thead className="bg-amber-50/50 text-[10px] text-amber-900/60 uppercase font-semibold">
                  <tr>
                    <th className="px-3 py-2">Name</th>
                    <th className="px-3 py-2">Email</th>
                    <th className="px-3 py-2">System Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-50">
                  {users.map((usr) => (
                    <tr key={usr.id}>
                      <td className="px-3 py-3 font-semibold text-amber-950">{usr.name}</td>
                      <td className="px-3 py-3 text-amber-900/60 font-mono">{usr.email}</td>
                      <td className="px-3 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                          usr.role === "admin"
                            ? "bg-purple-100 text-purple-800"
                            : usr.role === "staff"
                            ? "bg-pink-100 text-pink-800"
                            : "bg-blue-100 text-blue-800"
                        }`}>
                          {usr.role}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Staff onboarding registrar */}
          <div className="md:col-span-5 bg-white border border-amber-100 p-5 rounded-3xl shadow-sm space-y-4">
            <h4 className="font-serif font-semibold text-amber-950">Onboard New Baker / Staff</h4>
            
            {staffSuccess && (
              <p className="text-[11px] text-green-700 bg-green-50 p-2.5 rounded-lg font-semibold border border-green-200">
                {staffSuccess}
              </p>
            )}

            <form onSubmit={handleOnboardStaff} className="space-y-4 text-xs">
              <div>
                <label className="block text-amber-900/60 font-semibold mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  placeholder="Oliver Baker"
                  className="w-full px-3 py-2.5 bg-amber-50/20 border border-amber-200 focus:border-pink-300 rounded-xl text-amber-950 font-semibold"
                />
              </div>
              <div>
                <label className="block text-amber-900/60 font-semibold mb-1">Staff Email Address</label>
                <input
                  type="email"
                  required
                  value={staffEmail}
                  onChange={(e) => setStaffEmail(e.target.value)}
                  placeholder="oliver@cakeshop.com"
                  className="w-full px-3 py-2.5 bg-amber-50/20 border border-amber-200 focus:border-pink-300 rounded-xl text-amber-950"
                />
              </div>
              <div>
                <label className="block text-amber-900/60 font-semibold mb-1">Staff Password</label>
                <input
                  type="password"
                  required
                  value={staffPassword}
                  onChange={(e) => setStaffPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2.5 bg-amber-50/20 border border-amber-200 focus:border-pink-300 rounded-xl text-amber-950"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl transition-all shadow cursor-pointer"
              >
                Register Staff Account
              </button>
            </form>
          </div>

        </div>
      )}

      {activeTab === "reviews" && (
        <div className="bg-white border border-amber-100 rounded-3xl p-5 sm:p-6 shadow-sm space-y-6">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div>
              <h3 className="font-serif font-bold text-lg text-amber-950">Review Moderation Center</h3>
              <p className="text-xs text-amber-900/60 mt-1">Review feedback, approve constructive comments, or remove spam ratings.</p>
            </div>
            
            {/* Quick Metrics */}
            {(() => {
              const pending = allReviews.filter(r => !r.approved).length;
              const approved = allReviews.filter(r => r.approved).length;
              return (
                <div className="flex gap-4">
                  <div className="px-4 py-2 bg-amber-50 border border-amber-100 rounded-xl text-center">
                    <span className="text-xs text-amber-900/50 block font-medium">Pending Review</span>
                    <strong className="text-sm font-bold text-amber-950">{pending}</strong>
                  </div>
                  <div className="px-4 py-2 bg-green-50 border border-green-100 rounded-xl text-center">
                    <span className="text-xs text-green-800/60 block font-medium">Approved Reviews</span>
                    <strong className="text-sm font-bold text-green-950">{approved}</strong>
                  </div>
                </div>
              );
            })()}
          </div>

          <div className="overflow-x-auto whitespace-nowrap border border-amber-100 rounded-2xl">
            <table className="w-full text-xs text-left text-amber-950/80">
              <thead className="bg-amber-50 text-[10px] text-amber-900/50 uppercase tracking-wider font-semibold border-b border-amber-100">
                <tr>
                  <th className="px-4 py-3">Cake Target</th>
                  <th className="px-4 py-3">Reviewer</th>
                  <th className="px-4 py-3">Rating</th>
                  <th className="px-4 py-3">Message</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Moderation Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-100">
                {allReviews.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-sm text-amber-900/50 italic">
                      🧁 No customer reviews exist in the system yet.
                    </td>
                  </tr>
                ) : (
                  allReviews.map((review) => (
                    <tr key={review.id} className="hover:bg-amber-50/10">
                      <td className="px-4 py-4 font-semibold text-amber-950">{review.productName}</td>
                      <td className="px-4 py-4">{review.customerName}</td>
                      <td className="px-4 py-4">
                        <div className="flex gap-0.5 text-yellow-500">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              size={12}
                              className={i < review.rating ? "fill-current text-yellow-500" : "text-amber-200"}
                            />
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-4 max-w-xs truncate italic text-amber-900/70 font-sans" title={review.text}>
                        "{review.text}"
                      </td>
                      <td className="px-4 py-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          review.approved
                            ? "bg-green-100 text-green-800"
                            : "bg-amber-100 text-amber-800 animate-pulse"
                        }`}>
                          {review.approved ? "Approved & Live" : "Pending Approval"}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          {review.approved ? (
                            <button
                              onClick={() => handleModerateReview(review.productId, review.id, false)}
                              disabled={reviewActionLoading}
                              className="px-2.5 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 text-[10px] font-bold rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                            >
                              Hide
                            </button>
                          ) : (
                            <button
                              onClick={() => handleModerateReview(review.productId, review.id, true)}
                              disabled={reviewActionLoading}
                              className="px-2.5 py-1.5 bg-green-600 hover:bg-green-700 text-white text-[10px] font-bold rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                            >
                              Approve
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteReview(review.productId, review.id)}
                            disabled={reviewActionLoading}
                            className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                            title="Delete Review"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
