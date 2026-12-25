import React from "react";
import { CheckCircle2, Clock, ChefHat, Sparkles, Truck, PackageCheck } from "lucide-react";
import { OrderStepStatus } from "../types";
import { useLanguage } from "../context/LanguageContext";

interface VisualOrderTrackerProps {
  orderId: string;
  currentStep: OrderStepStatus;
  deliveryDateTime?: string;
}

export const VisualOrderTracker: React.FC<VisualOrderTrackerProps> = ({
  orderId,
  currentStep = "Received",
  deliveryDateTime,
}) => {
  const { t, lang } = useLanguage();
  const isNl = lang === "nl";

  const steps: { key: OrderStepStatus; label: string; icon: React.ReactNode }[] = [
    { key: "Received", label: isNl ? "Bestelling Ontvangen" : "Order Received", icon: <Clock className="w-4 h-4" /> },
    { key: "Baking", label: isNl ? "In de Oven" : "Oven Baking", icon: <ChefHat className="w-4 h-4" /> },
    { key: "Decorating", label: isNl ? "Ambachtelijk Versieren" : "Artisan Decorating", icon: <Sparkles className="w-4 h-4" /> },
    { key: "Quality Check", label: isNl ? "Kwaliteitscontrole" : "Quality Inspected", icon: <PackageCheck className="w-4 h-4" /> },
    { key: "Out for Delivery", label: isNl ? "Klaar voor Afhalen" : "Out for Delivery", icon: <Truck className="w-4 h-4" /> },
    { key: "Delivered", label: isNl ? "Afgehaald & Genoten" : "Delivered & Enjoyed", icon: <CheckCircle2 className="w-4 h-4" /> },
  ];

  const getStepIndex = (stepKey: OrderStepStatus) => {
    const idx = steps.findIndex((s) => s.key === stepKey);
    return idx >= 0 ? idx : 0;
  };

  const activeIndex = getStepIndex(currentStep);

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 shadow-sm my-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-gray-100 mb-6">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
            {t("tracker_badge")}
          </span>
          <h3 className="font-bold text-gray-900 text-base sm:text-lg mt-1">
            {isNl ? `Bestelling #${orderId} ${t("tracker_timeline_title")}` : `Order #${orderId} ${t("tracker_timeline_title")}`}
          </h3>
        </div>
        {deliveryDateTime && (
          <div className="text-left sm:text-right">
            <span className="text-xs text-gray-500 block">{t("tracker_target_time")}</span>
            <span className="text-xs font-bold text-amber-800">{deliveryDateTime}</span>
          </div>
        )}
      </div>

      {/* Progress Timeline */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
        {steps.map((s, idx) => {
          const isDone = idx < activeIndex;
          const isCurrent = idx === activeIndex;

          return (
            <div
              key={s.key}
              className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-2 ${
                isCurrent
                  ? "bg-amber-50 border-amber-500 ring-2 ring-amber-300 shadow-sm"
                  : isDone
                  ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                  : "bg-gray-50 border-gray-200 text-gray-400 opacity-60"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                  isCurrent
                    ? "bg-amber-600 text-white animate-bounce"
                    : isDone
                    ? "bg-emerald-600 text-white"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {s.icon}
              </div>
              <span className="font-bold text-xs line-clamp-1">{s.label}</span>
              <span className="text-[10px] text-gray-500">
                {isDone ? t("tracker_done") : isCurrent ? t("tracker_in_progress") : t("tracker_queued")}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
