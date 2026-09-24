import React, { useEffect, useRef, useState } from "react";
import { MapPin, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

interface DeliveryZone {
  name: string;
  lat: number;
  lng: number;
  radiusKm: number;
}

interface DeliveryMapProps {
  address: string;
  onAddressChange: (address: string) => void;
  onValidityChange: (isValid: boolean) => void;
}

// Haversine formula to get distance between two coordinates in km
function getDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function DeliveryMap({ address, onAddressChange, onValidityChange }: DeliveryMapProps) {
  const { t } = useLanguage();
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const circlesRef = useRef<any[]>([]);

  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [checkStatus, setCheckStatus] = useState<"idle" | "checking" | "inside" | "outside">("idle");
  const [checkedAddress, setCheckedAddress] = useState("");

  // Fetch delivery zones from server
  useEffect(() => {
    fetch("/api/delivery-zones")
      .then((r) => r.json())
      .then((data) => setZones(data.zones || []))
      .catch(() => {
        // Fallback sample zones
        setZones([
          { name: "Amsterdam", lat: 52.3676, lng: 4.9041, radiusKm: 15 },
          { name: "Utrecht", lat: 52.0907, lng: 5.1214, radiusKm: 12 },
          { name: "Rotterdam", lat: 51.9244, lng: 4.4777, radiusKm: 12 },
        ]);
      });
  }, []);

  // Initialize Leaflet map once zones are loaded
  useEffect(() => {
    if (!mapRef.current || zones.length === 0) return;

    // Dynamically import Leaflet
    const initMap = async () => {
      try {
        const L = (await import("leaflet" as any)) as any;

        // Fix default icon paths broken by bundlers
        delete L.Icon.Default.prototype._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
          iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
          shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
        });

        if (leafletMapRef.current) {
          leafletMapRef.current.remove();
          leafletMapRef.current = null;
        }

        const centerLat = zones.reduce((s, z) => s + z.lat, 0) / zones.length;
        const centerLng = zones.reduce((s, z) => s + z.lng, 0) / zones.length;

        const map = L.map(mapRef.current, {
          center: [centerLat, centerLng],
          zoom: 8,
          scrollWheelZoom: false,
        });

        leafletMapRef.current = map;

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '© <a href="https://openstreetmap.org">OpenStreetMap</a>',
          maxZoom: 18,
        }).addTo(map);

        // Draw circles for each zone
        circlesRef.current = zones.map((zone) => {
          const circle = L.circle([zone.lat, zone.lng], {
            color: "#e91e8c",
            fillColor: "#f48fb1",
            fillOpacity: 0.18,
            weight: 2,
            radius: zone.radiusKm * 1000,
          }).addTo(map);

          // City label marker
          const icon = L.divIcon({
            className: "",
            html: `<div style="background:#be185d;color:#fff;padding:3px 8px;border-radius:12px;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.2)">${zone.name}</div>`,
            iconAnchor: [30, 10],
          });
          L.marker([zone.lat, zone.lng], { icon }).addTo(map);

          return circle;
        });
      } catch (err) {
        console.error("Leaflet init error:", err);
      }
    };

    initMap();

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, [zones]);

  const handleCheckAddress = async () => {
    if (!address.trim()) return;
    setCheckStatus("checking");
    setCheckedAddress(address.trim());

    try {
      const res = await fetch(`/api/geocode?address=${encodeURIComponent(address.trim())}`);
      const data = await res.json();

      if (!data.lat || !data.lng) {
        setCheckStatus("outside");
        onValidityChange(false);
        return;
      }

      const lat = parseFloat(data.lat);
      const lng = parseFloat(data.lng);

      // Check if within any zone
      const inside = zones.some((z) => getDistanceKm(lat, lng, z.lat, z.lng) <= z.radiusKm);

      setCheckStatus(inside ? "inside" : "outside");
      onValidityChange(inside);

      // Place a pin on the map
      if (leafletMapRef.current) {
        const L = (await import("leaflet" as any)) as any;
        markersRef.current.forEach((m) => m.remove());

        const pin = L.marker([lat, lng], {
          icon: L.divIcon({
            className: "",
            html: `<div style="background:${inside ? "#16a34a" : "#dc2626"};width:14px;height:14px;border-radius:50%;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3)"></div>`,
            iconAnchor: [7, 7],
          }),
        }).addTo(leafletMapRef.current);
        markersRef.current = [pin];

        leafletMapRef.current.setView([lat, lng], 11, { animate: true });
      }
    } catch {
      setCheckStatus("outside");
      onValidityChange(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Address input */}
      <div>
        <label className="block text-amber-900/60 font-semibold mb-1 text-xs">
          {t("cart_address")}
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            required
            value={address}
            onChange={(e) => {
              onAddressChange(e.target.value);
              setCheckStatus("idle");
            }}
            placeholder={t("cart_address_placeholder")}
            className="flex-1 px-3 py-2 bg-amber-50/20 border border-amber-200 focus:border-pink-300 focus:outline-none rounded-xl text-amber-950 font-medium text-xs"
          />
          <button
            type="button"
            onClick={handleCheckAddress}
            disabled={checkStatus === "checking" || !address.trim()}
            className="px-3 py-2 bg-pink-600 hover:bg-pink-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shrink-0 flex items-center gap-1"
          >
            {checkStatus === "checking" ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <MapPin size={13} />
            )}
            {t("delivery_zone_check")}
          </button>
        </div>

        {/* Status feedback */}
        {checkStatus === "inside" && (
          <div className="mt-2 flex items-center gap-1.5 text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-1.5 text-xs font-semibold">
            <CheckCircle size={14} />
            {t("delivery_inside")}
          </div>
        )}
        {checkStatus === "outside" && (
          <div className="mt-2 flex items-center gap-1.5 text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-1.5 text-xs font-semibold">
            <XCircle size={14} />
            {t("delivery_outside")}
          </div>
        )}
        {checkStatus === "checking" && (
          <div className="mt-2 flex items-center gap-1.5 text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5 text-xs font-semibold">
            <Loader2 size={14} className="animate-spin" />
            {t("delivery_checking")}
          </div>
        )}
      </div>

      {/* Leaflet map */}
      <div
        ref={mapRef}
        className="w-full rounded-2xl overflow-hidden border border-amber-200 shadow-sm"
        style={{ height: 220 }}
      />

      {/* Zone legend */}
      {zones.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {zones.map((z) => (
            <span
              key={z.name}
              className="inline-flex items-center gap-1 text-[11px] font-semibold bg-pink-50 border border-pink-200 text-pink-800 px-2.5 py-1 rounded-full"
            >
              <MapPin size={10} />
              {z.name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
