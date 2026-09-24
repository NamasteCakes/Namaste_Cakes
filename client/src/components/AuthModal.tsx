import React, { useState } from "react";
import { X, Lock, Mail, User, Phone, ShoppingBag, Store } from "lucide-react";
import { User as UserType } from "../types";
import { useLanguage } from "../context/LanguageContext";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (token: string, user: UserType) => void;
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const { t } = useLanguage();
  const [isLogin, setIsLogin] = useState(true);
  const [profileType, setProfileType] = useState<"customer" | "shopowner">("customer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleDemoLogin = async (role: "customer" | "shopowner") => {
    setError("");
    setLoading(true);
    const demoEmail = role === "shopowner" ? "admin@cakeshop.com" : "customer@cakeshop.com";
    const demoPassword = role === "shopowner" ? "admin123" : "customer123";

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: demoEmail, password: demoPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Demo login failed");
      onAuthSuccess(data.token, data.user);
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Authentication failed");
        onAuthSuccess(data.token, data.user);
        onClose();
      } else {
        // Register
        const url = profileType === "shopowner" ? "/api/auth/register-shopowner" : "/api/auth/register";
        const body = profileType === "shopowner"
          ? { name, email, password, phone, passcode }
          : { name, email, password, phone };

        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Registration failed");
        onAuthSuccess(data.token, data.user);
        onClose();
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div
        id="auth-modal-card"
        className="relative w-full max-w-md overflow-hidden bg-white border-2 border-pink-100 rounded-3xl shadow-2xl p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-amber-900/60 hover:text-amber-950 hover:bg-amber-100/50 rounded-full transition-colors"
        >
          <X size={20} />
        </button>

        {/* Decorative elements */}
        <div className="absolute -top-10 -left-10 w-24 h-24 bg-pink-100/50 rounded-full blur-2xl"></div>
        <div className="absolute -bottom-10 -right-10 w-24 h-24 bg-amber-100/50 rounded-full blur-2xl"></div>

        {/* Header with Logo */}
        <div className="text-center mb-6">
          <img src="/logo.png" alt="Namaste Cake" className="w-16 h-16 object-contain rounded-full border-2 border-pink-100 shadow-md mx-auto mb-3" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
          <h2 className="text-2xl font-serif font-semibold text-rose-900">
            {isLogin ? t("auth_welcome") : t("auth_create")}
          </h2>
          <p className="text-sm text-amber-900/70 mt-1">
            {isLogin ? t("auth_login_sub") : t("auth_register_sub")}
          </p>
        </div>

        {/* Profile Type Toggle (Register only) */}
        {!isLogin && (
          <div className="grid grid-cols-2 gap-3 mb-5">
            <button
              type="button"
              onClick={() => setProfileType("customer")}
              className={`p-3 rounded-2xl border-2 text-center transition-all cursor-pointer ${
                profileType === "customer"
                  ? "border-pink-400 bg-pink-50 shadow-md"
                  : "border-amber-200 bg-white hover:border-pink-300"
              }`}
            >
              <ShoppingBag size={22} className={`mx-auto mb-1 ${profileType === "customer" ? "text-pink-600" : "text-amber-500"}`} />
              <p className={`text-xs font-bold ${profileType === "customer" ? "text-pink-700" : "text-amber-700"}`}>{t("auth_profile_customer")}</p>
              <p className="text-[10px] text-amber-600 leading-tight mt-0.5">{t("auth_profile_hint_customer")}</p>
            </button>
            <button
              type="button"
              onClick={() => setProfileType("shopowner")}
              className={`p-3 rounded-2xl border-2 text-center transition-all cursor-pointer ${
                profileType === "shopowner"
                  ? "border-rose-500 bg-rose-50 shadow-md"
                  : "border-amber-200 bg-white hover:border-rose-300"
              }`}
            >
              <Store size={22} className={`mx-auto mb-1 ${profileType === "shopowner" ? "text-rose-600" : "text-amber-500"}`} />
              <p className={`text-xs font-bold ${profileType === "shopowner" ? "text-rose-700" : "text-amber-700"}`}>{t("auth_profile_shopowner")}</p>
              <p className="text-[10px] text-amber-600 leading-tight mt-0.5">{t("auth_profile_hint_shopowner")}</p>
            </button>
          </div>
        )}

        {error && (
          <div className="p-3 mb-4 text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs font-medium text-amber-900/80 mb-1">{t("auth_name")}</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-amber-900/40"><User size={16} /></span>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-amber-200 focus:border-pink-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-100 transition-all text-amber-950" />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-amber-900/80 mb-1">{t("auth_email")}</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-3 flex items-center text-amber-900/40"><Mail size={16} /></span>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jane@example.com" className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-amber-200 focus:border-pink-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-100 transition-all text-amber-950" />
            </div>
          </div>

          {!isLogin && (
            <div>
              <label className="block text-xs font-medium text-amber-900/80 mb-1">{t("auth_phone")}</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-amber-900/40"><Phone size={16} /></span>
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+31 20 123 4567" className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-amber-200 focus:border-pink-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-100 transition-all text-amber-950" />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-amber-900/80 mb-1">{t("auth_password")}</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-3 flex items-center text-amber-900/40"><Lock size={16} /></span>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-amber-200 focus:border-pink-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-100 transition-all text-amber-950" />
            </div>
          </div>

          {/* Shop Owner Passcode */}
          {!isLogin && profileType === "shopowner" && (
            <div>
              <label className="block text-xs font-medium text-rose-700 mb-1">🔑 Shop Owner Passcode</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-rose-400"><Lock size={16} /></span>
                <input type="password" required value={passcode} onChange={(e) => setPasscode(e.target.value)} placeholder="Enter shop owner passcode" className="w-full pl-9 pr-4 py-2.5 text-sm bg-rose-50 border border-rose-200 focus:border-rose-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-100 transition-all text-rose-950" />
              </div>
              <p className="text-[10px] text-rose-600 mt-1">Contact Namaste Cake admin for the passcode.</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-rose-700 hover:bg-rose-800 text-white font-medium rounded-xl transition-all shadow-md hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 text-sm"
          >
            {loading ? "Please wait..." : isLogin ? t("auth_submit_login") : t("auth_submit_register")}
          </button>
        </form>

        {/* Toggle login/register */}
        <div className="text-center mt-4">
          <button
            onClick={() => { setIsLogin(!isLogin); setError(""); }}
            className="text-xs text-pink-700 hover:text-pink-800 font-medium underline"
          >
            {isLogin ? t("auth_toggle_to_register") : t("auth_toggle_to_login")}
          </button>
        </div>

        {/* Demo Fast Login Panel */}
        <div className="mt-6 pt-5 border-t border-amber-100/80">
          <h4 className="text-xs font-semibold text-center text-amber-950/70 tracking-wider uppercase mb-3">
            {t("auth_demo_title")}
          </h4>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleDemoLogin("customer")}
              className="px-2 py-2.5 text-xs font-medium bg-amber-100/70 hover:bg-amber-100 border border-amber-200 text-amber-950 rounded-xl transition-colors cursor-pointer"
            >
              {t("auth_demo_customer")}
            </button>
            <button
              onClick={() => handleDemoLogin("shopowner")}
              className="px-2 py-2.5 text-xs font-medium bg-rose-100/70 hover:bg-rose-100 border border-rose-200 text-rose-950 rounded-xl transition-colors cursor-pointer"
            >
              {t("auth_demo_shopowner")}
            </button>
          </div>
          <p className="text-[10px] text-center text-amber-900/50 mt-2">{t("auth_demo_bypass")}</p>
        </div>
      </div>
    </div>
  );
}
