import React from "react";
import { Home, ShoppingBag, Sparkles, ShoppingCart, User as UserIcon } from "lucide-react";
import { User } from "../types";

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
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-lg border-t border-gray-200 z-40 px-3 py-2 shadow-2xl">
      <div className="grid grid-cols-5 gap-1 text-center">
        <button
          onClick={() => onSelectTab("home")}
          className={`flex flex-col items-center justify-center py-1 transition ${
            activeTab === "home" ? "text-amber-600 font-bold" : "text-gray-500 hover:text-gray-900"
          }`}
        >
          <Home className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">Home</span>
        </button>

        <button
          onClick={() => onSelectTab("shop")}
          className={`flex flex-col items-center justify-center py-1 transition ${
            activeTab === "shop" ? "text-amber-600 font-bold" : "text-gray-500 hover:text-gray-900"
          }`}
        >
          <ShoppingBag className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">Shop</span>
        </button>

        <button
          onClick={() => onSelectTab("custom-builder")}
          className={`flex flex-col items-center justify-center py-1 transition ${
            activeTab === "custom-builder" ? "text-amber-600 font-bold" : "text-gray-500 hover:text-gray-900"
          }`}
        >
          <div className="w-9 h-9 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 text-white flex items-center justify-center shadow-lg -mt-4 border-2 border-white">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="text-[10px] mt-0.5">Builder</span>
        </button>

        <button
          onClick={onOpenCart}
          className="flex flex-col items-center justify-center py-1 text-gray-500 hover:text-gray-900 relative transition"
        >
          <div className="relative">
            <ShoppingCart className="w-5 h-5 mb-0.5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-rose-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </div>
          <span className="text-[10px]">Cart</span>
        </button>

        <button
          onClick={() => (user ? onSelectTab("dashboard") : onOpenAuth())}
          className={`flex flex-col items-center justify-center py-1 transition ${
            activeTab === "dashboard" ? "text-amber-600 font-bold" : "text-gray-500 hover:text-gray-900"
          }`}
        >
          <UserIcon className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] truncate max-w-[50px]">
            {user ? (user.role === "shopowner" ? "Shop" : "Account") : "Login"}
          </span>
        </button>
      </div>
    </div>
  );
};
