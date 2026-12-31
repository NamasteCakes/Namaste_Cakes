import React from "react";
import { MapPin, Clock } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export interface PickupOutlet {
  id: string;
  name: string;
  address: string;
  city: string;
  lat: number;
  lng: number;
  hours: string;
  phone: string;
}

interface StorePickupMapProps {
  outlets: PickupOutlet[];
  selectedOutletId?: string;
  onSelectOutlet: (outlet: PickupOutlet) => void;
}

export const StorePickupMap: React.FC<StorePickupMapProps> = ({
  outlets,
  selectedOutletId,
  onSelectOutlet,
}) => {
  const { t } = useLanguage();

  return (
    <div className="bg-[#fbf6f2] border border-[#eadadd] rounded-[14px] p-3 space-y-2.5">
      <h4 className="font-bold text-[#57313f] text-xs flex items-center gap-1.5">
        <MapPin size={14} className="text-[#85465b]" />
        {t("pickup_select_outlet_title")}
      </h4>

      <div className="grid grid-cols-1 gap-2">
        {outlets.length === 0 && (
          <p className="rounded-lg bg-white px-3 py-2 text-[11px] text-[#786b6e]">
            {t("pickup_no_locations")}
          </p>
        )}
        {outlets.map((out) => {
          const isSelected = selectedOutletId === out.id || selectedOutletId === out.name;
          return (
            <button
              key={out.id}
              type="button"
              onClick={() => onSelectOutlet(out)}
              className={`p-2.5 rounded-[12px] border text-left text-xs transition-all cursor-pointer ${
                isSelected
                  ? "bg-[#f5e4e6] border-[#57313f] font-bold text-[#57313f]"
                  : "bg-white border-[#eadadd] hover:border-[#d99aaa] text-[#30272b]"
              }`}
            >
              <div className="font-bold flex items-center justify-between">
                <span>{out.name}</span>
                <span className="text-[10px] font-medium text-[#786b6e] flex items-center gap-1">
                  <Clock size={11} /> {out.hours}
                </span>
              </div>
              <div className="text-[11px] text-[#786b6e] mt-0.5">{out.address}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
