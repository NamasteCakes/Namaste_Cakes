import React, { useState } from "react";
import { ShoppingBag, User as UserIcon, LogOut, Menu, X, Shield } from "lucide-react";
import { User } from "../types";
import { useLanguage } from "../context/LanguageContext";

interface HeaderProps {
  user: User | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  cartItemCount: number;
  onOpenCart: () => void;
}

export default function Header({
  user,
  onOpenAuth,
  onLogout,
  currentTab,
  setCurrentTab,
  cartItemCount,
  onOpenCart,
}: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();

  const navItems = [
    { id: "home", label: t("nav_home") },
    { id: "browse", label: t("nav_browse") },
    { id: "customizer", label: t("nav_custom") },
  ];

  const handleNavClick = (tabId: string) => {
    setCurrentTab(tabId);
    setIsOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 border-b border-pink-100/80 backdrop-blur-md shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">

          {/* Logo — Namaste Cake */}
          <div
            onClick={() => handleNavClick("home")}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <img
              src="/logo.png"
              alt="Namaste Cake Logo"
              className="w-14 h-14 object-contain rounded-full border-2 border-pink-100 shadow-md group-hover:scale-105 transition-transform duration-200"
              onError={(e) => {
                // Fallback if logo not found
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
            <div>
              <span className="font-serif text-xl sm:text-2xl font-bold text-rose-800 tracking-tight leading-none block">
                {t("brand_name")}
              </span>
              <span className="text-[10px] sm:text-xs font-mono tracking-wider text-pink-500 uppercase font-semibold leading-none block mt-0.5">
                {t("brand_tagline")}
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`px-4 py-2.5 rounded-xl font-medium text-sm transition-all cursor-pointer ${
                  currentTab === item.id
                    ? "bg-pink-50 text-pink-700 shadow-sm border-b border-pink-100"
                    : "text-amber-900/80 hover:text-amber-950 hover:bg-amber-100/30"
                }`}
              >
                {item.label}
              </button>
            ))}

            {user && user.role === "customer" && (
              <button
                onClick={() => handleNavClick("dashboard")}
                className={`px-4 py-2.5 rounded-xl font-medium text-sm transition-all cursor-pointer ${
                  currentTab === "dashboard"
                    ? "bg-pink-50 text-pink-700 shadow-sm"
                    : "text-amber-900/80 hover:text-amber-950 hover:bg-amber-100/30"
                }`}
              >
                🍰 {t("nav_dashboard")}
              </button>
            )}

            {user && user.role === "shopowner" && (
              <button
                onClick={() => handleNavClick("shop-dashboard")}
                className={`px-4 py-2.5 rounded-xl font-semibold text-sm transition-all cursor-pointer flex items-center gap-1.5 ${
                  currentTab === "shop-dashboard"
                    ? "bg-rose-600 text-white shadow-md shadow-rose-100"
                    : "bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200"
                }`}
              >
                <Shield size={15} />
                {t("nav_shop_dashboard")}
              </button>
            )}
          </nav>

          {/* User Controls & Language Toggle & Cart */}
          <div className="flex items-center gap-2 sm:gap-3">

            {/* Language Toggle */}
            <div className="hidden sm:flex items-center bg-amber-50 border border-amber-200 rounded-xl overflow-hidden">
              <button
                onClick={() => setLang("en")}
                className={`px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                  lang === "en" ? "bg-rose-600 text-white" : "text-amber-700 hover:bg-amber-100"
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLang("nl")}
                className={`px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                  lang === "nl" ? "bg-rose-600 text-white" : "text-amber-700 hover:bg-amber-100"
                }`}
              >
                NL
              </button>
            </div>

            {/* Shopping Cart Button */}
            <button
              onClick={onOpenCart}
              className="relative p-3 text-amber-900/80 hover:text-amber-950 bg-amber-100/30 hover:bg-amber-100/60 rounded-xl transition-all cursor-pointer group"
              aria-label="Shopping Cart"
            >
              <ShoppingBag size={20} className="group-hover:scale-105 transition-transform" />
              {cartItemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white ring-2 ring-white">
                  {cartItemCount}
                </span>
              )}
            </button>

            {/* Profile or Auth Button */}
            {user ? (
              <div className="flex items-center gap-2">
                <div className="hidden lg:flex flex-col text-right">
                  <span className="text-xs font-semibold text-amber-950 leading-tight">{user.name}</span>
                  <span className="text-[9px] font-mono tracking-wider text-pink-600 leading-none capitalize font-semibold">
                    {user.role === "shopowner" ? "🏪 Shop Owner" : "🛍️ Customer"}
                  </span>
                </div>
                <button
                  onClick={onLogout}
                  className="p-3 text-red-600/80 hover:text-red-700 bg-red-50 hover:bg-red-100/80 border border-red-100/50 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer text-xs font-medium"
                  title="Logout"
                >
                  <LogOut size={16} />
                  <span className="hidden sm:inline">{t("nav_logout")}</span>
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="px-4 py-2.5 sm:px-5 sm:py-3 bg-rose-700 hover:bg-rose-800 text-white font-medium rounded-xl transition-all shadow-md text-xs sm:text-sm cursor-pointer flex items-center gap-1.5 hover:scale-[1.01]"
              >
                <UserIcon size={16} />
                {t("nav_login")}
              </button>
            )}

            {/* Mobile Hamburger */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2.5 text-amber-950 md:hidden bg-amber-100/30 hover:bg-amber-100/60 rounded-xl transition-colors cursor-pointer"
            >
              {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Panel */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-pink-100 py-4 px-4 space-y-2 animate-in slide-in-from-top-4 duration-150">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`w-full text-left px-4 py-3 rounded-xl font-medium text-sm transition-all ${
                currentTab === item.id
                  ? "bg-pink-50 text-pink-700 font-semibold"
                  : "text-amber-900 hover:bg-amber-100/30"
              }`}
            >
              {item.label}
            </button>
          ))}

          {user && user.role === "customer" && (
            <button
              onClick={() => handleNavClick("dashboard")}
              className="w-full text-left px-4 py-3 rounded-xl font-medium text-sm text-amber-900 hover:bg-amber-100/30 transition-all"
            >
              🍰 {t("nav_dashboard")}
            </button>
          )}

          {user && user.role === "shopowner" && (
            <button
              onClick={() => handleNavClick("shop-dashboard")}
              className="w-full text-left px-4 py-3 rounded-xl font-bold text-sm bg-rose-100 text-rose-800 transition-all"
            >
              🏪 {t("nav_shop_dashboard")}
            </button>
          )}

          {/* Mobile Language Toggle */}
          <div className="flex gap-2 px-2 pt-2">
            <button onClick={() => setLang("en")} className={`flex-1 py-2 text-xs font-bold rounded-xl ${lang === "en" ? "bg-rose-600 text-white" : "bg-amber-100 text-amber-800"}`}>EN</button>
            <button onClick={() => setLang("nl")} className={`flex-1 py-2 text-xs font-bold rounded-xl ${lang === "nl" ? "bg-rose-600 text-white" : "bg-amber-100 text-amber-800"}`}>NL</button>
          </div>
        </div>
      )}
    </header>
  );
}
