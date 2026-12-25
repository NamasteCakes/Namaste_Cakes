import React, { useState, useEffect } from "react";
import { X, Lock, Mail, User, Phone } from "lucide-react";
import { User as UserType } from "../types";
import { useLanguage } from "../context/LanguageContext";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (token: string, user: UserType) => void;
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const { t, lang } = useLanguage();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [resetStep, setResetStep] = useState<"request" | "verify">("request");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const resetForm = () => {
    setEmail("");
    setPassword("");
    setName("");
    setPhone("");
    setError("");
    setMessage("");
    setLoading(false);
    setIsForgotPassword(false);
    setResetStep("request");
    setResetCode("");
    setNewPassword("");
  };

  useEffect(() => {
    if (isOpen) {
      setIsLogin(true);
      resetForm();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        if (isForgotPassword && resetStep === "request") {
          const res = await fetch("/api/auth/forgot-password", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Password reset could not be requested");
          setResetStep("verify");
          setMessage(t("auth_reset_sent"));
          return;
        }

        if (isForgotPassword) {
          const res = await fetch("/api/auth/reset-password", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, code: resetCode, newPassword }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Password could not be changed");
          setIsForgotPassword(false);
          setResetStep("request");
          setResetCode("");
          setNewPassword("");
          setPassword("");
          setMessage(t("auth_reset_success"));
          return;
        }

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
        // Register as customer
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password, phone }),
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
            {isForgotPassword ? t("auth_forgot_title") : isLogin ? t("auth_welcome") : t("auth_create")}
          </h2>
          <p className="text-sm text-amber-900/70 mt-1">
            {isForgotPassword ? t("auth_forgot_sub") : isLogin ? t("auth_login_sub") : t("auth_register_sub")}
          </p>
        </div>

        {error && (
          <div className="p-3 mb-4 text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl">
            {error}
          </div>
        )}
        {message && (
          <div className="p-3 mb-4 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl">
            {message}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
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

          {!isForgotPassword && <div>
            <label className="block text-xs font-medium text-amber-900/80 mb-1">{t("auth_password")}</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-3 flex items-center text-amber-900/40"><Lock size={16} /></span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={isLogin ? "current-password" : "new-password"}
                placeholder="••••••••"
                className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-amber-200 focus:border-pink-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-100 transition-all text-amber-950"
              />
            </div>
          </div>}

          {isLogin && !isForgotPassword && (
            <div className="text-right -mt-2">
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setMessage("");
                  setPassword("");
                  setIsForgotPassword(true);
                  setResetStep("request");
                }}
                className="text-xs text-pink-700 hover:text-pink-800 font-medium underline cursor-pointer"
              >
                {t("auth_forgot_password")}
              </button>
            </div>
          )}

          {isForgotPassword && resetStep === "verify" && (
            <>
              <div>
                <label className="block text-xs font-medium text-amber-900/80 mb-1">{t("auth_reset_code")}</label>
                <input
                  type="text"
                  required
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={resetCode}
                  onChange={(event) => setResetCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                  className="w-full px-4 py-2.5 text-sm bg-white border border-amber-200 focus:border-pink-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-100 text-amber-950 tracking-[0.3em]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-amber-900/80 mb-1">{t("auth_new_password")}</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className="w-full px-4 py-2.5 text-sm bg-white border border-amber-200 focus:border-pink-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-100 text-amber-950"
                />
                <p className="mt-1 text-[11px] text-amber-900/60">{t("auth_password_hint")}</p>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-rose-700 hover:bg-rose-800 text-white font-medium rounded-xl transition-all shadow-md hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 text-sm cursor-pointer"
          >
            {loading
              ? (lang === "nl" ? "Even geduld..." : "Please wait...")
              : isForgotPassword
                ? resetStep === "request"
                  ? t("auth_send_reset_code")
                  : t("auth_change_password")
                : isLogin
                  ? t("auth_submit_login")
                  : t("auth_submit_register")}
          </button>
        </form>

        {/* Toggle login/register */}
        <div className="text-center mt-4">
          <button
            type="button"
            onClick={() => {
              if (isForgotPassword) {
                setIsForgotPassword(false);
                setResetStep("request");
                setResetCode("");
                setNewPassword("");
                setError("");
                setMessage("");
              } else {
                setIsLogin(!isLogin);
                resetForm();
              }
            }}
            className="text-xs text-pink-700 hover:text-pink-800 font-medium underline cursor-pointer"
          >
            {isForgotPassword
              ? t("auth_back_to_login")
              : isLogin
                ? t("auth_toggle_to_register")
                : t("auth_toggle_to_login")}
          </button>
        </div>
      </div>
    </div>
  );
}
