import React, { useState, useEffect } from "react";
import { Mail, Phone, MapPin, Clock, Heart, ArrowRight } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export default function Footer() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [zones, setZones] = useState<{name:string}[]>([]);

  useEffect(() => {
    fetch("/api/delivery-zones")
      .then(r => r.json())
      .then(d => setZones(d.zones || []))
      .catch(() => setZones([{name:"Amsterdam"},{name:"Utrecht"},{name:"Rotterdam"}]));
  }, []);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail("");
    }
  };

  return (
    <footer className="bg-amber-950 text-amber-50">
      
      {/* Newsletter Block */}
      <div className="border-b border-amber-900/60 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div>
            <h3 className="text-xl sm:text-2xl font-serif font-semibold text-pink-300">Join the Namaste Cake Family</h3>
            <p className="text-sm text-amber-200/80 mt-2">
              Subscribe to receive updates on our seasonal collections, exclusive promotions, allergy-safe menus, and baking tips!
            </p>
          </div>
          <div>
            {subscribed ? (
              <div className="p-4 bg-pink-900/30 border border-pink-500/30 rounded-2xl text-center text-pink-200 text-sm font-medium">
                🎉 Welcome to the club! Check your inbox soon for your 10% WELCOME coupon.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full px-4 py-3 text-sm bg-amber-900/40 border border-amber-800/80 focus:border-pink-300 focus:outline-none focus:ring-1 focus:ring-pink-300 rounded-xl text-amber-50 placeholder:text-amber-200/50"
                />
                <button
                  type="submit"
                  className="px-5 py-3 bg-pink-600 hover:bg-pink-700 text-white font-medium text-sm rounded-xl transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  Join
                  <ArrowRight size={16} />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        
        {/* Brand Card */}
        <div className="space-y-4">
          <span className="font-serif text-2xl font-bold text-pink-300 tracking-tight">Sweet Delight</span>
          <p className="text-sm text-amber-200/70 leading-relaxed">
            Crafting magnificent, artistic custom cakes and hand-baked gourmet pastries using 100% organic, ethically sourced local ingredients.
          </p>
          <div className="flex gap-3 pt-2">
            {["Instagram", "Facebook", "Pinterest", "TikTok"].map((network) => (
              <span
                key={network}
                className="text-xs px-2.5 py-1 bg-amber-900/40 text-amber-200 hover:text-white border border-amber-800/80 rounded-md transition-colors cursor-pointer"
              >
                {network}
              </span>
            ))}
          </div>
        </div>

        {/* Operating Hours */}
        <div className="space-y-4">
          <h4 className="text-sm font-semibold tracking-wider text-pink-300 uppercase">Bakery Hours</h4>
          <ul className="space-y-2.5 text-sm text-amber-200/80">
            <li className="flex items-center gap-2">
              <Clock size={16} className="text-pink-400 shrink-0" />
              <span>Tuesday – Friday: 8:00 AM – 6:00 PM</span>
            </li>
            <li className="flex items-center gap-2">
              <Clock size={16} className="text-pink-400 shrink-0" />
              <span>Saturday – Sunday: 8:00 AM – 4:00 PM</span>
            </li>
            <li className="flex items-center gap-2 text-red-300/80">
              <Clock size={16} className="text-red-400 shrink-0" />
              <span>Monday: Closed for deep cleaning</span>
            </li>
          </ul>
        </div>

        {/* Contact Info */}
        <div className="space-y-4">
          <h4 className="text-sm font-semibold tracking-wider text-pink-300 uppercase">Say Hello</h4>
          <ul className="space-y-2.5 text-sm text-amber-200/80">
            <li className="flex items-center gap-2">
              <MapPin size={16} className="text-pink-400 shrink-0" />
              <span>123 Sweet Tooth Lane, Frosting Hills</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone size={16} className="text-pink-400 shrink-0" />
              <span>+1 (555) 345-CAKE</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail size={16} className="text-pink-400 shrink-0" />
              <span>orders@sweetdelightbakery.com</span>
            </li>
          </ul>
        </div>

        {/* Local Delivery Info */}
        <div className="space-y-4">
          <h4 className="text-sm font-semibold tracking-wider text-pink-300 uppercase">Delivery Zone</h4>
          <p className="text-sm text-amber-200/70 leading-relaxed">
            We deliver safely within a 15-mile radius of our bakery with professional cooling vans. Setup & Tiered Delivery options available upon request.
          </p>
          <div className="p-3 bg-amber-900/30 border border-amber-800/80 rounded-xl text-xs text-pink-200 font-medium">
            ⚠️ Standard Custom Designs require at least 48 hours notice. Larger Wedding Cakes require 14 days.
          </div>
        </div>

      </div>

      {/* Copyright Footer */}
      <div className="border-t border-amber-900/60 py-6 text-center text-xs text-amber-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p>© 2026 Sweet Delight Artisanal Bakery. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Baked with passion and <Heart size={12} className="text-pink-500 fill-pink-500" /> in California.
          </p>
        </div>
      </div>

    </footer>
  );
}
