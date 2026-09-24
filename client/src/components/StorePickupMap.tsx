import React, { useEffect, useRef } from "react";
import L from "leaflet";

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
  const mapRef = useRef<HTMLDivElement | null>(null);
  const leafletMap = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    if (!leafletMap.current) {
      // Center of the Netherlands (around Utrecht)
      leafletMap.current = L.map(mapRef.current).setView([52.1, 4.9], 8);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 18,
      }).addTo(leafletMap.current);
    }

    const map = leafletMap.current;

    // Clear previous markers
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        map.removeLayer(layer);
      }
    });

    // Custom Icon
    const storeIcon = L.icon({
      iconUrl: "https://cdn-icons-png.flaticon.com/512/2776/2776067.png",
      iconSize: [36, 36],
      iconAnchor: [18, 36],
      popupAnchor: [0, -32],
    });

    outlets.forEach((out) => {
      const marker = L.marker([out.lat, out.lng], { icon: storeIcon }).addTo(map);

      const popupHtml = `
        <div style="font-family: system-ui, sans-serif; padding: 4px;">
          <h4 style="margin: 0 0 4px; font-weight: bold; color: #78350f;">${out.name}</h4>
          <p style="margin: 0 0 4px; font-size: 11px; color: #4b5563;">${out.address}</p>
          <p style="margin: 0 0 6px; font-size: 10px; color: #6b7280;">⏰ ${out.hours}</p>
          <button id="btn-select-${out.id}" style="background: #d97706; color: white; border: none; padding: 4px 8px; border-radius: 6px; font-weight: bold; font-size: 11px; cursor: pointer;">
            Select Outlet
          </button>
        </div>
      `;

      marker.bindPopup(popupHtml);

      marker.on("popupopen", () => {
        const btn = document.getElementById(`btn-select-${out.id}`);
        if (btn) {
          btn.onclick = () => {
            onSelectOutlet(out);
            map.closePopup();
          };
        }
      });
    });

    return () => {
      // Keep map instance alive
    };
  }, [outlets, selectedOutletId, onSelectOutlet]);

  return (
    <div className="bg-white border border-amber-200 rounded-2xl p-4 my-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-bold text-gray-900 text-sm flex items-center gap-2">
          🏪 Select Physical Store Pickup Outlet
        </h4>
        <span className="text-xs text-amber-700 font-semibold">Click Outlet Marker to Confirm</span>
      </div>

      {/* Outlets Pill Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-3">
        {outlets.map((out) => {
          const isSelected = selectedOutletId === out.id || selectedOutletId === out.name;
          return (
            <button
              key={out.id}
              type="button"
              onClick={() => onSelectOutlet(out)}
              className={`p-3 rounded-xl border text-left text-xs transition-all ${
                isSelected
                  ? "bg-amber-100 border-amber-600 font-bold text-amber-900 ring-2 ring-amber-400"
                  : "bg-gray-50 border-gray-200 hover:border-amber-300 text-gray-700"
              }`}
            >
              <div className="font-bold">{out.name}</div>
              <div className="text-[11px] text-gray-500 line-clamp-1">{out.address}</div>
            </button>
          );
        })}
      </div>

      <div ref={mapRef} className="w-full h-56 rounded-xl border border-gray-300 overflow-hidden" />
    </div>
  );
};
