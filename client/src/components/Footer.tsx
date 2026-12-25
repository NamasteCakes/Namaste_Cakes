import React, { useState } from "react";
import { Clock, Heart, ArrowRight } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export default function Footer() {
  const { t, lang } = useLanguage();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail("");
    }
  };

  return (
    <footer className="bg-[#57313f] text-[#fff5f2] mt-12">
      {/* Newsletter Block */}
      <div className="border-b border-[#ffffff2a] py-10">
        <div className="site-container grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div>
            <h3 className="text-2xl font-serif font-medium text-white tracking-[-0.03em]">
              {lang === "nl" ? "Sluit u aan bij " : "Join the "}
              <span className="text-[#efcbd2] italic">Namaste Cake</span>
              {lang === "nl" ? "" : " Family"}
            </h3>
            <p className="text-sm text-[#f6e5e6]/80 mt-1">
              {lang === "nl"
                ? "Ontvang updates over onze nieuwe bento collecties, maatwerk opties en allergievrije menu's."
                : "Subscribe for updates on seasonal collections, fresh bento bakes, and allergy-friendly menus."}
            </p>
          </div>
          <div>
            {subscribed ? (
              <div className="p-3.5 bg-[#85465b]/50 border border-[#efcbd2]/40 rounded-full text-center text-[#fff5f2] text-xs font-semibold">
                {lang === "nl"
                  ? "Welkom! Uw kortingscode is WELCOME10."
                  : "Welcome to the club! Your discount coupon is WELCOME10."}
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={lang === "nl" ? "Voer uw e-mailadres in" : "Enter your email address"}
                  className="w-full px-4 py-3 text-xs sm:text-sm bg-white/10 border border-[#ffffff2a] focus:border-[#d99aaa] focus:outline-none rounded-full text-white placeholder:text-[#e7cbd1]/70"
                />
                <button
                  type="submit"
                  className="px-6 py-3 bg-[#85465b] hover:bg-[#d99aaa] hover:text-[#57313f] text-white font-bold text-xs sm:text-sm rounded-full transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  {lang === "nl" ? "Aanmelden" : "Join"}
                  <ArrowRight size={14} />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="site-container py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Brand Card */}
        <div className="space-y-3">
          <div className="font-serif text-[1.65rem] font-medium text-white tracking-[-0.03em]">
            Namaste <span className="text-[#efcbd2] italic">Cake</span>
          </div>
          <p className="text-xs text-[#f6e5e6]/80 leading-relaxed">{t("footer_tagline")}</p>
          <div className="flex gap-2 pt-2">
            {["Instagram", "Facebook", "TikTok"].map((network) => (
              <span
                key={network}
                className="text-[11px] px-3 py-1 bg-white/10 text-[#f6e5e6] hover:bg-[#85465b] border border-[#ffffff2a] rounded-full transition-colors cursor-pointer"
              >
                {network}
              </span>
            ))}
          </div>
        </div>

        {/* Operating Hours */}
        <div className="space-y-3">
          <h4 className="text-[11px] font-extrabold tracking-[0.16em] text-[#efcbd2] uppercase">
            {t("footer_hours_title")}
          </h4>
          <ul className="space-y-2 text-xs text-[#f6e5e6]/85">
            <li className="flex items-center gap-2">
              <Clock size={15} className="text-[#d99aaa] shrink-0" />
              <strong className="text-white">{t("footer_hours_daily")}</strong>
            </li>
            <li className="text-[11px] text-[#e7cbd1] leading-relaxed">{t("footer_hours_notice")}</li>
          </ul>
        </div>

        {/* Ordering Guidelines */}
        <div className="space-y-3">
          <h4 className="text-[11px] font-extrabold tracking-[0.16em] text-[#efcbd2] uppercase">
            {lang === "nl" ? "Bestelrichtlijnen" : "Ordering Guidelines"}
          </h4>
          <div className="p-3.5 bg-white/10 border border-[#ffffff2a] rounded-2xl text-xs text-[#fff5f2] leading-relaxed font-medium">
            {t("top_notice_bar")}
          </div>
          <p className="text-[11px] text-[#e7cbd1]">{t("top_notice_bento_hint")}</p>
        </div>
      </div>

      {/* Copyright Footer */}
      <div className="border-t border-[#ffffff2a] py-6 text-center text-xs text-[#e7cbd1]">
        <div className="site-container flex flex-col sm:flex-row justify-between items-center gap-2">
          <p>© 2026 {t("footer_rights")}</p>
          <p className="flex items-center gap-1 text-[11px]">
            {t("brand_tagline")} <Heart size={12} className="text-[#d99aaa] fill-[#d99aaa]" /> in the Netherlands.
          </p>
        </div>
      </div>
    </footer>
  );
}
