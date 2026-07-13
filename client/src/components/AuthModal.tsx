import React, { useState } from "react";
import { X, Lock, Mail, User, Phone, Sparkles } from "lucide-react";
import { User as UserType } from "../types";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (token: string, user: UserType) => void;
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleDemoLogin = async (role: "customer" | "staff" | "admin") => {
    setError("");
    setLoading(true);
    const demoEmail = `${role}@cakeshop.com`;
    const demoPassword = `${role}123`;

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

    const url = isLogin ? "/api/auth/login" : "/api/auth/register";
    const body = isLogin ? { email, password } : { name, email, password, phone };

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Authentication failed");
      onAuthSuccess(data.token, data.user);
      onClose();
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
        className="relative w-full max-w-md overflow-hidden bg-amber-50/95 border-2 border-amber-100 rounded-3xl shadow-2xl p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-150"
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

        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center p-3 bg-pink-50 text-pink-600 rounded-2xl mb-3">
            <Sparkles size={24} className="animate-pulse" />
          </div>
          <h2 className="text-2xl font-serif font-semibold text-amber-950">
            {isLogin ? "Welcome Back to Sweet Delight" : "Create Your Account"}
          </h2>
          <p className="text-sm text-amber-900/70 mt-1">
            {isLogin ? "Log in to view order statuses and checkout" : "Join us to order customized gourmet cakes"}
          </p>
        </div>

        {error && (
          <div className="p-3 mb-4 text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs font-medium text-amber-900/80 mb-1">Full Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-amber-900/40">
                  <User size={16} />
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                  className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-amber-200 focus:border-pink-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-100 transition-all text-amber-950"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-amber-900/80 mb-1">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-3 flex items-center text-amber-900/40">
                <Mail size={16} />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane@example.com"
                className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-amber-200 focus:border-pink-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-100 transition-all text-amber-950"
              />
            </div>
          </div>

          {!isLogin && (
            <div>
              <label className="block text-xs font-medium text-amber-900/80 mb-1">Phone Number (Optional)</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-amber-900/40">
                  <Phone size={16} />
                </span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="555-0199"
                  className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-amber-200 focus:border-pink-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-100 transition-all text-amber-950"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-amber-900/80 mb-1">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-3 flex items-center text-amber-900/40">
                <Lock size={16} />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-amber-200 focus:border-pink-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-100 transition-all text-amber-950"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-pink-600 hover:bg-pink-700 text-white font-medium rounded-xl transition-all shadow-md shadow-pink-100 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 text-sm"
          >
            {loading ? "Please wait..." : isLogin ? "Sign In" : "Register Account"}
          </button>
        </form>

        {/* Toggle between login & register */}
        <div className="text-center mt-4">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-xs text-pink-700 hover:text-pink-800 font-medium underline"
          >
            {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
          </button>
        </div>

        {/* Demo Fast Login Panel */}
        <div className="mt-6 pt-5 border-t border-amber-100/80">
          <h4 className="text-xs font-semibold text-center text-amber-950/70 tracking-wider uppercase mb-3">
            🍰 Demo Quick Access Accounts
          </h4>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleDemoLogin("customer")}
              className="px-2 py-2 text-xs font-medium bg-amber-100/70 hover:bg-amber-100 border border-amber-200 text-amber-950 rounded-xl transition-colors cursor-pointer"
            >
              👩‍🍳 Customer
            </button>
            <button
              onClick={() => handleDemoLogin("staff")}
              className="px-2 py-2 text-xs font-medium bg-pink-100/70 hover:bg-pink-100 border border-pink-200 text-pink-950 rounded-xl transition-colors cursor-pointer"
            >
              👩‍🍳 Bakery Staff
            </button>
            <button
              onClick={() => handleDemoLogin("admin")}
              className="px-2 py-2 text-xs font-medium bg-purple-100/70 hover:bg-purple-100 border border-purple-200 text-purple-950 rounded-xl transition-colors cursor-pointer"
            >
              👑 Shop Owner
            </button>
          </div>
          <p className="text-[10px] text-center text-amber-900/50 mt-2">
            Bypass registrations! Click any button to instantly explore full user-role views.
          </p>
        </div>
      </div>
    </div>
  );
}
