import React from "react";
import { ShoppingBag, Sparkles, ShoppingCart, User as UserIcon, Mail } from "lucide-react";
import { User } from "../types";
import { useLanguage } from "../context/LanguageContext";

interface MobileBottomNavProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
  cartCount: number;
  user?: User | null;
  onOpenAuth: () => void;
  onOpenCart: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onSelectTab,
  cartCount,
  user,
  onOpenAuth,
  onOpenCart,
}) => {
  const { t, lang } = useLanguage();
  const isNl = lang === "nl";

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-[#fffdfb]/95 backdrop-blur-lg border-t border-[#eadadd] z-40 px-3 py-2 shadow-lg">
      <div className="grid grid-cols-5 gap-1 text-center">
        <button
          onClick={() => onSelectTab("browse")}
          className={`flex flex-col items-center justify-center py-1 transition ${
            activeTab === "browse" ? "text-[#57313f] font-bold" : "text-[#786b6e] hover:text-[#57313f]"
          }`}
        >
          <ShoppingBag className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">{t("mobile_nav_shop")}</span>
        </button>

        <button
          onClick={() => onSelectTab("inquiry")}
          className={`flex flex-col items-center justify-center py-1 transition ${
            activeTab === "inquiry" ? "text-[#57313f] font-bold" : "text-[#786b6e] hover:text-[#57313f]"
          }`}
        >
          <Mail className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">{t("nav_inquiry")}</span>
        </button>

        <button
          onClick={() => onSelectTab("customizer")}
          className={`flex flex-col items-center justify-center py-1 transition ${
            activeTab === "customizer" ? "text-[#57313f] font-bold" : "text-[#786b6e] hover:text-[#57313f]"
          }`}
        >
          <div className="w-9 h-9 rounded-full bg-[#57313f] text-white flex items-center justify-center shadow-md -mt-4 border-2 border-[#fffdfb]">
            <Sparkles className="w-4 h-4 text-[#f5e4e6]" />
          </div>
          <span className="text-[10px] mt-0.5">{t("mobile_nav_builder")}</span>
        </button>

        <button
          onClick={onOpenCart}
          className="flex flex-col items-center justify-center py-1 text-[#786b6e] hover:text-[#57313f] relative transition"
        >
          <div className="relative">
            <ShoppingCart className="w-5 h-5 mb-0.5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-[#85465b] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </div>
          <span className="text-[10px]">{t("mobile_nav_cart")}</span>
        </button>

        <button
          onClick={() => (user ? onSelectTab("dashboard") : onOpenAuth())}
          className={`flex flex-col items-center justify-center py-1 transition ${
            activeTab === "dashboard" ? "text-[#57313f] font-bold" : "text-[#786b6e] hover:text-[#57313f]"
          }`}
        >
          <UserIcon className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] truncate max-w-[50px]">
            {user ? (user.role === "shopowner" ? (isNl ? "Winkel" : "Shop") : t("mobile_nav_account")) : t("mobile_nav_login")}
          </span>
        </button>
      </div>
    </div>
  );
};
