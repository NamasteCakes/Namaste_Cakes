import React, { useState } from "react";
import { Cake, ShoppingBag, User as UserIcon, LogOut, Menu, X, Settings, Shield, ClipboardList } from "lucide-react";
import { User } from "../types";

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

  const navItems = [
    { id: "home", label: "Home" },
    { id: "browse", label: "Browse Cakes" },
    { id: "customizer", label: "Custom Builder" },
  ];

  const handleNavClick = (tabId: string) => {
    setCurrentTab(tabId);
    setIsOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-amber-50/95 border-b border-amber-100/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          {/* Logo */}
          <div 
            onClick={() => handleNavClick("home")}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="p-2.5 bg-pink-500 text-white rounded-2xl shadow-md shadow-pink-200 group-hover:scale-110 transition-transform">
              <Cake size={24} />
            </div>
            <div>
              <span className="font-serif text-xl sm:text-2xl font-bold text-amber-950 tracking-tight leading-none block">
                Sweet Delight
              </span>
              <span className="text-[10px] sm:text-xs font-mono tracking-wider text-pink-600 uppercase font-semibold leading-none block mt-0.5">
                Artisanal Bakery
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

            {/* Quick role-specific tabs for logged in users */}
            {user && user.role === "customer" && (
              <button
                onClick={() => handleNavClick("dashboard")}
                className={`px-4 py-2.5 rounded-xl font-medium text-sm transition-all cursor-pointer ${
                  currentTab === "dashboard"
                    ? "bg-pink-50 text-pink-700 shadow-sm"
                    : "text-amber-900/80 hover:text-amber-950 hover:bg-amber-100/30"
                }`}
              >
                🍰 My Orders
              </button>
            )}

            {user && user.role === "staff" && (
              <button
                onClick={() => handleNavClick("staff-dashboard")}
                className={`px-4 py-2.5 rounded-xl font-semibold text-sm transition-all cursor-pointer flex items-center gap-1.5 ${
                  currentTab === "staff-dashboard"
                    ? "bg-pink-600 text-white shadow-md shadow-pink-100"
                    : "bg-pink-50 text-pink-700 hover:bg-pink-100 border border-pink-200"
                }`}
              >
                <ClipboardList size={16} />
                Staff Console
              </button>
            )}

            {user && user.role === "admin" && (
              <button
                onClick={() => handleNavClick("admin-dashboard")}
                className={`px-4 py-2.5 rounded-xl font-semibold text-sm transition-all cursor-pointer flex items-center gap-1.5 ${
                  currentTab === "admin-dashboard"
                    ? "bg-purple-600 text-white shadow-md shadow-purple-100"
                    : "bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200"
                }`}
              >
                <Shield size={16} />
                Admin Panel
              </button>
            )}
          </nav>

          {/* User Controls & Cart */}
          <div className="flex items-center gap-2 sm:gap-4">
            
            {/* Shopping Cart Button */}
            <button
              onClick={onOpenCart}
              className="relative p-3 text-amber-900/80 hover:text-amber-950 bg-amber-100/30 hover:bg-amber-100/60 rounded-xl transition-all cursor-pointer group"
              aria-label="Shopping Cart"
            >
              <ShoppingBag size={20} className="group-hover:scale-105 transition-transform" />
              {cartItemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-pink-600 text-[10px] font-bold text-white ring-2 ring-amber-50">
                  {cartItemCount}
                </span>
              )}
            </button>

            {/* Profile Dropdown or Auth Button */}
            {user ? (
              <div className="flex items-center gap-2">
                <div className="hidden lg:flex flex-col text-right">
                  <span className="text-xs font-semibold text-amber-950 leading-tight">
                    {user.name}
                  </span>
                  <span className="text-[9px] font-mono tracking-wider text-amber-900/60 leading-none capitalize">
                    {user.role} Account
                  </span>
                </div>
                <button
                  onClick={onLogout}
                  className="p-3 text-red-600/80 hover:text-red-700 bg-red-50 hover:bg-red-100/80 border border-red-100/50 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer text-xs font-medium"
                  title="Logout"
                >
                  <LogOut size={16} />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="px-4 py-2.5 sm:px-5 sm:py-3 bg-amber-950 hover:bg-amber-900 text-white font-medium rounded-xl transition-all shadow-md text-xs sm:text-sm cursor-pointer flex items-center gap-1.5 hover:scale-[1.01]"
              >
                <UserIcon size={16} />
                Sign In / Join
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
        <div className="md:hidden bg-amber-50/98 border-t border-amber-100 py-4 px-4 space-y-2 animate-in slide-in-from-top-4 duration-150">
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
              className={`w-full text-left px-4 py-3 rounded-xl font-medium text-sm transition-all ${
                currentTab === "dashboard"
                  ? "bg-pink-50 text-pink-700 font-semibold"
                  : "text-amber-900 hover:bg-amber-100/30"
              }`}
            >
              🍰 My Orders & Profile
            </button>
          )}

          {user && user.role === "staff" && (
            <button
              onClick={() => handleNavClick("staff-dashboard")}
              className={`w-full text-left px-4 py-3 rounded-xl font-bold text-sm bg-pink-100 text-pink-800 transition-all`}
            >
              📋 Staff Console
            </button>
          )}

          {user && user.role === "admin" && (
            <button
              onClick={() => handleNavClick("admin-dashboard")}
              className={`w-full text-left px-4 py-3 rounded-xl font-bold text-sm bg-purple-100 text-purple-800 transition-all`}
            >
              🛡️ Admin Panel
            </button>
          )}
        </div>
      )}
    </header>
  );
}
