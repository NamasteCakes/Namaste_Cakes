import React, { useState } from "react";
import { MessageSquare, ExternalLink, X, Check, Info, Settings } from "lucide-react";
import { OrderItem, AddonGiftItem } from "../types";
import { useLanguage } from "../context/LanguageContext";

interface DemoWhatsAppOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: OrderItem[];
  selectedAddons?: AddonGiftItem[];
  deliveryType: "delivery" | "pickup";
  deliveryDateTime: string;
  deliveryAddress?: string;
  pickupOutlet?: string;
  totalPrice: number;
  customerName?: string;
  customerPhone?: string;
  notes?: string;
}

export const DemoWhatsAppOrderModal: React.FC<DemoWhatsAppOrderModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  selectedAddons = [],
  deliveryType,
  deliveryDateTime,
  deliveryAddress,
  pickupOutlet,
  totalPrice,
  customerName = "Guest Customer",
  customerPhone = "+31 6 12345678",
  notes = "",
}) => {
  const { t, lang } = useLanguage();
  const isNl = lang === "nl";
  const [copied, setCopied] = useState(false);
  const [enabledForClients, setEnabledForClients] = useState(true);
  const whatsappNumber = "+31600000000"; // Shop Official WhatsApp Business Number

  if (!isOpen) return null;

  // Build pre-formatted order summary text
  const itemsText = cartItems
    .map(
      (item, idx) =>
        `${idx + 1}. *${item.name}* (x${item.quantity}) - €${(item.price * item.quantity).toFixed(2)}${
          item.flavor ? `\n   • ${isNl ? "Smaak" : "Flavor"}: ${item.flavor}` : ""
        }${item.size ? `\n   • ${isNl ? "Formaat" : "Size"}: ${item.size}` : ""}${
          item.isCustom && item.customSpecs
            ? `\n   • ${isNl ? "Maatwerk" : "Custom Specs"}: ${item.customSpecs.shape}, ${item.customSpecs.tiers} Tiers, "${item.customSpecs.message}"`
            : ""
        }`
    )
    .join("\n");

  const addonsText =
    selectedAddons.length > 0
      ? `\n\n🎁 *${isNl ? "Cadeaus & Toevoegingen" : "Add-on Celebration Gifts"}:*\n` +
        selectedAddons.map((a) => `   • ${a.name} (€${a.price.toFixed(2)})`).join("\n")
      : "";

  const fullPayload = `🎂 *NAMASTE CAKE — ${isNl ? "NIEUWE BESTELLING" : "NEW ORDER DEMO"}* 🎂\n\n👤 *${isNl ? "Klant" : "Customer"}:* ${customerName}\n📞 *${isNl ? "Telefoon" : "Phone"}:* ${customerPhone}\n🚚 *${isNl ? "Type" : "Order Type"}:* ${
    deliveryType === "delivery" ? (isNl ? "Bezorging" : "Local Delivery") : (isNl ? "Afhalen in Winkel" : "Store Pickup")
  }\n📅 *${isNl ? "Datum & Tijd" : "Date & Time"}:* ${deliveryDateTime || (isNl ? "Zoals gepland" : "As scheduled")}\n${
    deliveryType === "delivery"
      ? `📍 *${isNl ? "Bezorgadres" : "Delivery Address"}:* ${deliveryAddress || (isNl ? "Niet opgegeven" : "Not specified")}`
      : `🏪 *${isNl ? "Afhaallocatie" : "Pickup Outlet"}:* ${pickupOutlet || (isNl ? "Niet geselecteerd" : "Not selected")}`
  }\n\n🛒 *${isNl ? "Bestelde Artikelen" : "Order Items"}:*\n${itemsText}${addonsText}\n\n💰 *${isNl ? "Totaalbedrag" : "Total Estimated Price"}:* €${totalPrice.toFixed(
    2
  )}\n${notes ? `📝 *${isNl ? "Notitie" : "Special Notes"}:* ${notes}\n` : ""}\n${isNl ? "Bedankt voor uw bestelling bij Namaste Cake!" : "Thank you for baking with Namaste Cake!"}`;

  const whatsappUrl = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
    fullPayload
  )}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(fullPayload);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden border border-emerald-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-emerald-100" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-800/80 px-2 py-0.5 rounded-full">
                {t("wa_modal_badge")}
              </span>
              <h3 className="font-bold text-lg">{t("wa_modal_title")}</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/20 rounded-full transition text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5">
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-start gap-3">
            <Info className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <p className="text-xs text-emerald-900 leading-relaxed">
              {isNl
                ? "Deze demofunctie zet de volledige winkelwagen om in een gestructureerd WhatsApp-bestelbericht. Klik hieronder om dit direct te openen in WhatsApp Web of op uw telefoon."
                : "This demo feature formats the complete customer cart into a structured WhatsApp order payload. Clicking below will pre-fill this summary directly in WhatsApp Web or Mobile App for instant order confirmation."}
            </p>
          </div>

          {/* Code Payload Box */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-gray-700">
                {isNl ? "Geformatteerd Bestelbericht" : "Pre-Formatted Message Payload"}
              </label>
              <button
                onClick={handleCopy}
                className="text-xs text-emerald-700 hover:text-emerald-900 font-semibold flex items-center gap-1"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : null}
                {copied ? t("wa_modal_copied") : t("wa_modal_copy")}
              </button>
            </div>
            <pre className="bg-gray-900 text-emerald-400 p-4 rounded-xl text-xs font-mono whitespace-pre-wrap max-h-48 overflow-y-auto border border-gray-800 leading-relaxed">
              {fullPayload}
            </pre>
          </div>

          {/* Client Confirmation Toggle */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Settings className="w-4 h-4 text-gray-600" />
              <div>
                <span className="font-bold text-xs text-gray-900 block">
                  {isNl ? "Direct Bestellen via WhatsApp Inschakelen" : "Enable Direct WhatsApp Checkout"}
                </span>
                <span className="text-[11px] text-gray-500">
                  {isNl
                    ? "Laat klanten rechtstreeks bestellen via de WhatsApp-knop in de winkelwagen"
                    : "Allow customers to place orders directly via WhatsApp button in cart"}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setEnabledForClients(!enabledForClients)}
              className={`w-12 h-6 rounded-full transition-colors p-1 flex items-center ${
                enabledForClients ? "bg-emerald-600 justify-end" : "bg-gray-300 justify-start"
              }`}
            >
              <div className="w-4 h-4 rounded-full bg-white shadow-sm" />
            </button>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg transition"
            >
              <MessageSquare className="w-4 h-4" /> {isNl ? "Bestelling openen in WhatsApp" : "Open Order in WhatsApp"} <ExternalLink className="w-4 h-4" />
            </a>
            <button
              onClick={onClose}
              className="px-5 py-3 border border-gray-300 hover:bg-gray-100 rounded-xl text-xs font-bold text-gray-700 transition"
            >
              {isNl ? "Sluiten" : "Close Demo"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
