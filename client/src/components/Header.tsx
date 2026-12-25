import React, { useState } from "react";
import { ShoppingBag, User as UserIcon, LogOut, Menu, X, Shield, Sparkles } from "lucide-react";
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
    { id: "showcase", label: lang === "nl" ? "Galerij & Info" : "Gallery & Info" },
    { id: "browse", label: t("nav_bento_shelf") },
    { id: "customizer", label: t("nav_custom") },
    { id: "inquiry", label: t("nav_inquiry") },
  ];

  const handleNavClick = (tabId: string) => {
    setCurrentTab(tabId);
    setIsOpen(false);
    if (tabId !== "inquiry") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="sticky top-0 z-40">
      {/* Announcement & Namaste Cake Promotion Bar */}
      <div className="w-full bg-[#57313f] text-[#fff7f4] px-3 py-2 text-xs tracking-[0.06em] text-center flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
        <span className="font-semibold flex items-center gap-1.5 text-[#f5e4e6]">
          <Sparkles size={12} className="text-[#d99aaa]" />
          {lang === "nl" ? "Ambachtelijk. Vers. Namaste." : "Handcrafted. Fresh. Namaste."}
        </span>
        <span className="hidden md:inline opacity-40">•</span>
        <span className="hidden sm:inline opacity-90">{t("top_notice_bento_hint")}</span>
        <button
          onClick={() => handleNavClick("customizer")}
          className="text-[11px] font-bold bg-[#85465b] hover:bg-[#d99aaa] hover:text-[#57313f] text-white px-3 py-0.5 rounded-full transition-colors cursor-pointer"
        >
          {lang === "nl" ? "Ontwerp Taart →" : "Build Custom Cake →"}
        </button>
      </div>

      {/* Main Sticky Header */}
      <header className="bg-[#fffdfb]/92 border-b border-[#eadadd]/80 backdrop-blur-md">
        <div className="site-container">
          <div className="flex justify-between items-center h-[78px] gap-4">
            {/* Brand Logo — Namaste Cake */}
            <div
              onClick={() => handleNavClick("showcase")}
              className="flex items-center gap-2.5 cursor-pointer group shrink-0"
            >
              <img
                src="/logo.png"
                alt="Namaste Cake Logo"
                className="w-[50px] h-[50px] object-contain rounded-full border border-[#eadadd] bg-white group-hover:scale-105 transition-transform duration-200"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
              <div>
                <span className="font-serif text-[1.45rem] sm:text-[1.55rem] font-bold text-[#57313f] tracking-[-0.05em] leading-none block whitespace-nowrap">
                  Namaste <i className="font-normal text-[#85465b]">Cake</i>
                </span>
                <span className="text-[10px] tracking-[0.14em] text-[#786b6e] uppercase font-bold leading-none block mt-1">
                  {t("brand_tagline")}
                </span>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-6">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`text-[13.5px] font-semibold transition-all cursor-pointer py-1.5 px-3 rounded-full ${
                    currentTab === item.id
                      ? "bg-[#f5e4e6] text-[#57313f]"
                      : "text-[#594b50] hover:text-[#85465b]"
                  }`}
                >
                  {item.label}
                </button>
              ))}

              {user && user.role === "customer" && (
                <button
                  onClick={() => handleNavClick("dashboard")}
                  className={`text-[13.5px] font-semibold transition-all cursor-pointer py-1.5 px-3 rounded-full ${
                    currentTab === "dashboard"
                      ? "bg-[#f5e4e6] text-[#57313f]"
                      : "text-[#594b50] hover:text-[#85465b]"
                  }`}
                >
                  {t("nav_dashboard")}
                </button>
              )}

              {user && user.role === "shopowner" && (
                <button
                  onClick={() => handleNavClick("shop-dashboard")}
                  className={`text-[13.5px] font-bold transition-all cursor-pointer py-1.5 px-3.5 rounded-full flex items-center gap-1.5 ${
                    currentTab === "shop-dashboard"
                      ? "bg-[#57313f] text-white"
                      : "bg-[#f5e4e6] text-[#57313f] hover:bg-[#eadadd]"
                  }`}
                >
                  <Shield size={14} />
                  {t("nav_shop_dashboard")}
                </button>
              )}
            </nav>

            {/* Right Controls */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* Language Toggle */}
              <div className="hidden lg:flex items-center bg-[#fbf6f2] border border-[#eadadd] rounded-full p-0.5">
                <button
                  onClick={() => setLang("en")}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-full transition-colors cursor-pointer ${
                    lang === "en" ? "bg-[#57313f] text-white" : "text-[#786b6e] hover:text-[#57313f]"
                  }`}
                >
                  EN
                </button>
                <button
                  onClick={() => setLang("nl")}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-full transition-colors cursor-pointer ${
                    lang === "nl" ? "bg-[#57313f] text-white" : "text-[#786b6e] hover:text-[#57313f]"
                  }`}
                >
                  NL
                </button>
              </div>

              {/* Shopping Cart Button */}
              <button
                onClick={onOpenCart}
                className="relative w-10 h-10 flex items-center justify-center text-[#57313f] bg-white hover:bg-[#f5e4e6] border border-[#eadadd] rounded-full transition-all cursor-pointer"
                aria-label="Shopping Cart"
              >
                <ShoppingBag size={18} />
                {cartItemCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#85465b] text-[10px] font-bold text-white ring-2 ring-[#fffdfb]">
                    {cartItemCount}
                  </span>
                )}
              </button>

              {/* Profile or Auth Button */}
              {user ? (
                <div className="flex items-center gap-2">
                  <div className="hidden lg:flex flex-col text-right">
                    <span className="text-xs font-bold text-[#30272b] leading-tight">{user.name}</span>
                    <span className="text-[10px] tracking-wider text-[#85465b] leading-none capitalize font-semibold">
                      {user.role === "shopowner"
                        ? lang === "nl" ? "Winkelier" : "Shop Owner"
                        : lang === "nl" ? "Klant" : "Customer"}
                    </span>
                  </div>
                  <button
                    onClick={onLogout}
                    className="px-3.5 py-2 text-[#57313f] hover:text-white bg-[#f5e4e6] hover:bg-[#85465b] border border-[#eadadd] rounded-full transition-all flex items-center gap-1.5 cursor-pointer text-xs font-bold"
                    title="Logout"
                  >
                    <LogOut size={14} />
                    <span className="hidden sm:inline">{t("nav_logout")}</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={onOpenAuth}
                  className="hidden lg:inline-flex items-center gap-2 px-5 py-2.5 bg-[#57313f] hover:bg-[#85465b] text-white font-bold rounded-full transition-all text-xs sm:text-sm cursor-pointer hover:-translate-y-0.5"
                >
                  <UserIcon size={15} />
                  {t("nav_login")}
                </button>
              )}

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-[42px] h-[42px] flex items-center justify-center text-[#57313f] lg:hidden bg-white border border-[#eadadd] rounded-full transition-colors cursor-pointer"
                aria-label="Toggle Menu"
              >
                {isOpen ? <X size={19} /> : <Menu size={19} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Panel */}
        {isOpen && (
          <div className="lg:hidden bg-[#fffdfb] border-t border-[#eadadd] py-4 px-5 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left px-4 py-2.5 rounded-full font-semibold text-sm transition-all ${
                  currentTab === item.id
                    ? "bg-[#f5e4e6] text-[#57313f]"
                    : "text-[#594b50] hover:bg-[#fbf6f2]"
                }`}
              >
                {item.label}
              </button>
            ))}

            {user && user.role === "customer" && (
              <button
                onClick={() => handleNavClick("dashboard")}
                className="w-full text-left px-4 py-2.5 rounded-full font-semibold text-sm text-[#594b50] hover:bg-[#fbf6f2] transition-all"
              >
                {t("nav_dashboard")}
              </button>
            )}

            {user && user.role === "shopowner" && (
              <button
                onClick={() => handleNavClick("shop-dashboard")}
                className="w-full text-left px-4 py-2.5 rounded-full font-bold text-sm bg-[#f5e4e6] text-[#57313f] transition-all"
              >
                {t("nav_shop_dashboard")}
              </button>
            )}

            {!user && (
              <button
                onClick={() => {
                  setIsOpen(false);
                  onOpenAuth();
                }}
                className="w-full py-2.5 px-4 bg-[#57313f] text-white rounded-full text-sm font-bold"
              >
                {t("nav_login")}
              </button>
            )}

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setLang("en")}
                className={`flex-1 py-2 text-xs font-bold rounded-full border ${
                  lang === "en" ? "bg-[#57313f] text-white border-[#57313f]" : "bg-[#fbf6f2] text-[#786b6e] border-[#eadadd]"
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLang("nl")}
                className={`flex-1 py-2 text-xs font-bold rounded-full border ${
                  lang === "nl" ? "bg-[#57313f] text-white border-[#57313f]" : "bg-[#fbf6f2] text-[#786b6e] border-[#eadadd]"
                }`}
              >
                NL
              </button>
            </div>
          </div>
        )}
      </header>
    </div>
  );
}
