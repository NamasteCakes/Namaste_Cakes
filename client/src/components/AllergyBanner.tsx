import React, { useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export default function AllergyBanner() {
  const { t } = useLanguage();
  const [dismissed, setDismissed] = useState(() => {
    return sessionStorage.getItem("allergy_banner_dismissed") === "true";
  });

  if (dismissed) return null;

  const handleDismiss = () => {
    sessionStorage.setItem("allergy_banner_dismissed", "true");
    setDismissed(true);
  };

  return (
    <div className="w-full bg-[#fbf6f2] border-b border-[#eadadd] px-4 py-2.5 flex items-center justify-between gap-3 z-40 relative">
      <div className="w-[min(1160px,91%)] mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <AlertTriangle size={15} className="text-[#85465b] shrink-0" />
          <p className="text-xs text-[#57313f] font-medium leading-snug">
            {t("allergy_banner")}
          </p>
        </div>
        <button
          onClick={handleDismiss}
          className="shrink-0 flex items-center gap-1 text-[11px] font-bold text-[#57313f] hover:bg-[#f5e4e6] bg-white border border-[#eadadd] px-3 py-1 rounded-full transition-colors cursor-pointer"
          aria-label="Dismiss allergy banner"
        >
          <X size={12} />
          {t("allergy_banner_close")}
        </button>
      </div>
    </div>
  );
}
