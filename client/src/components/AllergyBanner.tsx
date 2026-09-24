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
    <div className="w-full bg-amber-50 border-b-2 border-amber-300 px-4 py-2.5 flex items-center justify-between gap-3 z-40 relative">
      <div className="flex items-center gap-2.5 flex-1 min-w-0">
        <AlertTriangle size={16} className="text-amber-600 shrink-0" />
        <p className="text-xs text-amber-900 font-medium leading-snug">
          {t("allergy_banner")}
        </p>
      </div>
      <button
        onClick={handleDismiss}
        className="shrink-0 flex items-center gap-1 text-[11px] font-semibold text-amber-700 hover:text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
        aria-label="Dismiss allergy banner"
      >
        <X size={12} />
        {t("allergy_banner_close")}
      </button>
    </div>
  );
}
