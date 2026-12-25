import React, { useState } from "react";
import { Sparkles, Calendar, Gift, Check, ChevronRight } from "lucide-react";
import { FestivalEvent } from "../types";
import { useLanguage } from "../context/LanguageContext";

interface DualFestivalBannerProps {
  festivals: FestivalEvent[];
  onApplyCoupon: (code: string) => void;
  onFilterOccasion?: (occasion: string) => void;
}

export const DualFestivalBanner: React.FC<DualFestivalBannerProps> = ({
  festivals,
  onApplyCoupon,
  onFilterOccasion,
}) => {
  const { lang } = useLanguage();
  const isNl = lang === "nl";
  const [activeTab, setActiveTab] = useState<"all" | "nepal" | "western">("all");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const filtered = festivals.filter((f) => {
    if (activeTab === "all") return true;
    return f.type === activeTab;
  });

  const handleCopy = (code?: string) => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    onApplyCoupon(code);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  return (
    <div className="bg-gradient-to-r from-[#57313f] via-[#703c50] to-[#85465b] text-white shadow-[0_18px_55px_rgba(79,43,56,0.12)] rounded-[20px] p-5 sm:p-6 mb-6 border border-[#d99aaa]/30">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/15 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-[#f5e4e6]" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-serif font-medium tracking-[-0.03em] flex items-center gap-2">
              {isNl ? "Feestelijke Seizoensacties" : "Festive Celebration Hub"}
            </h2>
            <p className="text-xs sm:text-sm text-[#f5e4e6]/85">
              {isNl
                ? "Nepalese BS & Westerse AD Feestdagenspecials • Bestel Vooraf met Korting"
                : "Nepali BS & Western AD Festival Specials • Pre-Order & Claim Discounts"}
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-black/20 p-1 rounded-full self-start md:self-auto backdrop-blur-sm border border-white/15 text-xs">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-3.5 py-1.5 rounded-full transition-all font-bold cursor-pointer ${
              activeTab === "all"
                ? "bg-white text-[#57313f] shadow-sm"
                : "text-white/80 hover:text-white"
            }`}
          >
            {isNl ? "Alle" : "All Events"}
          </button>
          <button
            onClick={() => setActiveTab("nepal")}
            className={`px-3.5 py-1.5 rounded-full transition-all font-bold cursor-pointer ${
              activeTab === "nepal"
                ? "bg-[#f5e4e6] text-[#57313f] shadow-sm"
                : "text-white/80 hover:text-white"
            }`}
          >
            {isNl ? "Nepalees (BS)" : "Nepali (BS)"}
          </button>
          <button
            onClick={() => setActiveTab("western")}
            className={`px-3.5 py-1.5 rounded-full transition-all font-bold cursor-pointer ${
              activeTab === "western"
                ? "bg-[#d99aaa] text-[#57313f] shadow-sm"
                : "text-white/80 hover:text-white"
            }`}
          >
            {isNl ? "Westers (AD)" : "Western (AD)"}
          </button>
        </div>
      </div>

      {/* Festival Event Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((fest) => (
          <div
            key={fest.id}
            className="bg-white/10 hover:bg-white/15 transition-all backdrop-blur-md rounded-xl p-4 border border-white/20 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                    fest.type === "nepal"
                      ? "bg-amber-400 text-gray-900"
                      : "bg-rose-400 text-gray-900"
                  }`}
                >
                  {fest.type === "nepal" ? "🇳🇵 BS Kalender" : "🌍 AD Kalender"}
                </span>
                <span className="text-xs text-amber-200 flex items-center gap-1 font-medium">
                  <Calendar className="w-3.5 h-3.5" /> {fest.date}
                </span>
              </div>
              <h3 className="font-bold text-lg mb-1">{fest.title}</h3>
              <p className="text-xs text-white/90 mb-3">{fest.bannerText}</p>
            </div>

            <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
              {fest.code ? (
                <button
                  onClick={() => handleCopy(fest.code)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-white text-gray-900 hover:bg-amber-100 rounded-lg text-xs font-bold transition-all shadow"
                >
                  {copiedCode === fest.code ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-green-600" /> {isNl ? "Toegepast!" : "Applied!"}
                    </>
                  ) : (
                    <>
                      <Gift className="w-3.5 h-3.5 text-rose-500" /> {fest.code}
                    </>
                  )}
                </button>
              ) : (
                <span className="text-xs text-amber-200 font-semibold">{isNl ? "Speciale Editie" : "Special Edition"}</span>
              )}

              {onFilterOccasion && (
                <button
                  onClick={() => onFilterOccasion(fest.title.split(" ")[1] || fest.title)}
                  className="text-xs text-white/90 hover:text-white underline flex items-center font-medium"
                >
                  {isNl ? "Bekijk Taarten" : "Browse Cakes"} <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
