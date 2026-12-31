import React from "react";
import { Gift, Plus, Check } from "lucide-react";
import { AddonGiftItem } from "../types";
import { useLanguage } from "../context/LanguageContext";

interface AddonGiftsSelectorProps {
  addons: AddonGiftItem[];
  selectedAddons: AddonGiftItem[];
  onToggleAddon: (addon: AddonGiftItem) => void;
}

export const AddonGiftsSelector: React.FC<AddonGiftsSelectorProps> = ({
  addons,
  selectedAddons,
  onToggleAddon,
}) => {
  const { t, lang } = useLanguage();
  const isNl = lang === "nl";
  const isSelected = (id: string) => selectedAddons.some((a) => a.id === id);

  const getAddonName = (addon: AddonGiftItem) => {
    if (!isNl) return addon.name;
    if (addon.name_nl) return addon.name_nl;
    const { name } = addon;
    if (name.includes("Candles")) return "Sprankelende Feestkaarsen (Set van 6)";
    if (name.includes("Rose")) return "Romantisch Boeket Verse Rozen";
    if (name.includes("Greeting Card") || name.includes("Calligraphy")) return "Handgeschreven Luxe Wenskaart";
    if (name.includes("Cider")) return "Alcoholvrije Mousserende Perzikcider (750ml)";
    return name;
  };

  return (
    <div className="bg-amber-50/50 border border-amber-200 rounded-2xl p-4 sm:p-5 mt-6">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 rounded-full bg-amber-200 flex items-center justify-center text-amber-800">
          <Gift className="w-4 h-4" />
        </div>
        <div>
          <h4 className="font-bold text-gray-900 text-sm sm:text-base">
            {t("addons_header_title")}
          </h4>
          <p className="text-xs text-gray-600">
            {t("addons_header_desc")}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {addons.map((addon) => {
          const active = isSelected(addon.id);
          return (
            <div
              key={addon.id}
              onClick={() => onToggleAddon(addon)}
              className={`cursor-pointer border rounded-xl p-2.5 transition-all flex flex-col justify-between ${
                active
                  ? "bg-amber-100/80 border-amber-500 shadow-sm ring-2 ring-amber-400"
                  : "bg-white border-gray-200 hover:border-amber-300 hover:shadow-sm"
              }`}
            >
              <div className="aspect-square w-full rounded-lg overflow-hidden mb-2 bg-gray-100">
                <img
                  src={addon.image}
                  alt={addon.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>

              <div>
                <h5 className="font-semibold text-gray-900 text-xs line-clamp-2 leading-tight mb-1">
                  {getAddonName(addon)}
                </h5>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-bold text-amber-800 text-xs">
                    €{addon.price.toFixed(2)}
                  </span>
                  <button
                    type="button"
                    className={`p-1 rounded-full text-xs font-semibold flex items-center justify-center ${
                      active
                        ? "bg-amber-600 text-white"
                        : "bg-gray-100 hover:bg-amber-200 text-gray-700"
                    }`}
                  >
                    {active ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
