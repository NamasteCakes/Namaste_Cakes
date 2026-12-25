import React, { useState } from "react";
import { Sparkles, Check, ChevronRight, ChevronLeft, Upload, Cake, Image as ImageIcon, Users } from "lucide-react";
import { CustomCakeOptions, CustomCakeSpecs } from "../types";
import { useLanguage } from "../context/LanguageContext";
import { ImageUploadField } from "./ImageUploadField";

interface StepCakeBuilderProps {
  customOptions: CustomCakeOptions;
  onAddToCart: (customSpecs: CustomCakeSpecs, calculatedPrice: number) => void;
}

export const StepCakeBuilder: React.FC<StepCakeBuilderProps> = ({
  customOptions,
  onAddToCart,
}) => {
  const { t, lang } = useLanguage();
  const [step, setStep] = useState(1);
  const [shape, setShape] = useState(customOptions.shapes[0] || "Round");
  const [tiers, setTiers] = useState(1);
  const [sizeOption, setSizeOption] = useState<"Small" | "Medium" | "Large">("Small");
  const [flavor, setFlavor] = useState(customOptions.flavors[0]?.name || "Chocolate Sponge");
  const [filling, setFilling] = useState(customOptions.fillings[0]?.name || "Chocolate");
  const [frosting, setFrosting] = useState(customOptions.frostings[0]?.name || "Buttercream");
  const [colorTheme, setColorTheme] = useState("Pastel Pink & Cream");
  const [selectedToppings, setSelectedToppings] = useState<string[]>(["Rainbow Sprinkles"]);
  const [message, setMessage] = useState("Baked with love!");
  const [referenceImage, setReferenceImage] = useState<string>("");

  React.useEffect(() => {
    if ((shape === "Heart" || shape === "Square" || sizeOption === "Small") && tiers > 1) {
      setTiers(1);
    }
  }, [shape, sizeOption, tiers]);

  // Calculate pricing
  const baseFlavorPrice = customOptions.flavors.find((f) => f.name === flavor)?.price || 25;
  const fillingPrice = customOptions.fillings.find((f) => f.name === filling)?.price || 8;
  const frostingPrice = customOptions.frostings.find((f) => f.name === frosting)?.price || 10;
  const tierObj = customOptions.tiers.find((t) => t.count === tiers) || { multiplier: 1.0 };
  
  // Size multiplier
  const sizeMultiplier = sizeOption === "Small" ? 1.0 : sizeOption === "Medium" ? 1.25 : 1.5;

  const toppingsTotal = selectedToppings.reduce((sum, tName) => {
    const tItem = customOptions.toppings.find((t) => t.name === tName);
    return sum + (tItem?.price || 4);
  }, 0);

  const totalPrice = Number((((baseFlavorPrice + fillingPrice + frostingPrice + toppingsTotal) * tierObj.multiplier) * sizeMultiplier).toFixed(2));

  const toggleTopping = (toppingName: string) => {
    if (selectedToppings.includes(toppingName)) {
      setSelectedToppings(selectedToppings.filter((t) => t !== toppingName));
    } else {
      setSelectedToppings([...selectedToppings, toppingName]);
    }
  };

  const handleFinish = () => {
    const specs: CustomCakeSpecs = {
      shape,
      tiers,
      flavor,
      filling,
      frosting,
      colorTheme: `${colorTheme} (${sizeOption} Size)`,
      toppings: selectedToppings,
      message,
      referenceImage: referenceImage || undefined,
    };
    onAddToCart(specs, totalPrice);
  };

  const stepTitles = [
    t("builder_step1"),
    t("builder_step2"),
    t("builder_step3"),
    t("builder_step4"),
    t("builder_step5"),
  ];

  const getFlavorName = (name: string) => {
    if (lang !== "nl") return name;
    if (name.includes("Chocolate")) return "Chocolade Cakebasis";
    if (name.includes("Eggless")) return "Eivrije Cakebasis";
    if (name.includes("Vanilla")) return "Vanille Cakebasis";
    return name;
  };

  const getFillingName = (name: string) => {
    if (lang !== "nl") return name;
    if (name === "Chocolate") return "Chocolade";
    if (name === "Vanilla") return "Vanille";
    if (name.includes("Strawberry")) return "Vanille met Aardbeienjam";
    if (name.includes("Mango")) return "Mangoroom";
    if (name.includes("Ganache")) return "Chocoladeganache";
    return name;
  };

  const getFrostingName = (name: string) => {
    if (lang !== "nl") return name;
    if (name === "Buttercream") return "Klassieke Botercreme";
    if (name === "Swiss Meringue") return "Zwitserse Meringue";
    if (name.includes("Whipped")) return "Kenmerkende Slagroom";
    if (name === "Ganache") return "Ganache";
    return name;
  };

  const getToppingName = (name: string) => {
    if (lang !== "nl") return name;
    if (name.includes("Rainbow")) return "Regenboog Suikerstrooisel";
    if (name.includes("Berries")) return "Verse Biologische Bessen";
    if (name.includes("Gold")) return "Eetbaar 24k Bladgoud";
    return name;
  };

  return (
    <div className="w-full max-w-6xl bg-white border border-[#eadadd] rounded-[20px] p-5 sm:p-8 shadow-[0_18px_55px_rgba(79,43,56,0.09)] mx-auto my-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#eadadd] pb-4 mb-6">
        <div>
          <span className="text-[11px] font-extrabold text-[#85465b] uppercase tracking-[0.16em] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#85465b]" /> Namaste Cake Studio
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-medium text-[#57313f] tracking-[-0.04em] mt-1">
            {t("builder_title")}
          </h2>
          <p className="text-xs text-[#786b6e]">{t("builder_subtitle")}</p>
        </div>
        <div className="text-right">
          <span className="text-[11px] text-[#786b6e] block">{t("builder_estimated_price")}</span>
          <span className="text-2xl sm:text-3xl font-bold text-[#57313f] font-serif">
            €{totalPrice.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Progress Steps Header */}
      <div className="flex items-center justify-between mb-8 overflow-x-auto pb-2 gap-2">
        {stepTitles.map((title, index) => {
          const stepNum = index + 1;
          const isActive = step === stepNum;
          const isDone = step > stepNum;
          return (
            <div
              key={title}
              onClick={() => setStep(stepNum)}
              className="cursor-pointer flex items-center gap-2 shrink-0 px-3 py-1.5 rounded-full hover:bg-[#fbf6f2] transition-colors"
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                  isActive
                    ? "bg-[#57313f] text-white ring-4 ring-[#f5e4e6]"
                    : isDone
                    ? "bg-[#85465b] text-white"
                    : "bg-[#fbf6f2] border border-[#eadadd] text-[#786b6e]"
                }`}
              >
                {isDone ? <Check className="w-4 h-4" /> : stepNum}
              </div>
              <span className={`text-xs font-bold ${isActive ? "text-[#57313f]" : "text-[#786b6e]"}`}>
                {title}
              </span>
            </div>
          );
        })}
      </div>

      {/* Step Contents */}
      <div className="min-h-[290px]">
        {/* Step 1: Shape (Hexagon removed per Item 10) */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-gray-900 text-lg">
                {lang === "nl" ? "Kies de Vorm van de Taart" : "Choose Cake Base Shape"}
              </h3>
              <span className="text-xs text-amber-800 font-medium bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                {lang === "nl" ? "Rond, Hart of Vierkant" : "Round, Heart or Square"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {customOptions.shapes.map((s) => (
                <div
                  key={s}
                  onClick={() => setShape(s)}
                  className={`cursor-pointer p-5 border rounded-2xl text-center transition-all flex flex-col items-center gap-2.5 ${
                    shape === s
                      ? "bg-amber-50 border-amber-600 shadow-md ring-2 ring-amber-400"
                      : "bg-white border-gray-200 hover:border-amber-300"
                  }`}
                >
                  <div className="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 shadow-xs">
                    <Cake className="w-7 h-7" />
                  </div>
                  <div>
                    <span className="font-bold text-gray-900 text-base block">
                      {lang === "nl" ? (s === "Round" ? "Rond" : s === "Heart" ? "Hart" : "Vierkant") : s}
                    </span>
                    <span className="text-xs text-amber-800/80 font-medium block mt-0.5">
                      {s === "Round"
                        ? t("builder_shape_round_hint")
                        : s === "Heart"
                        ? t("builder_shape_heart_hint")
                        : t("builder_shape_square_hint")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Tiers & Sizes per Item 10 */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-gray-900 text-lg">
                  {lang === "nl" ? "Kies Formaat & Aantal Lagen" : "Select Size & Number of Tiers"}
                </h3>
                <p className="text-xs text-gray-500">
                  {lang === "nl"
                    ? "Kies het aantal gasten en lagen voor uw viering"
                    : "Choose serving capacity for your guests"}
                </p>
              </div>
              {(shape === "Heart" || shape === "Square") && (
                <span className="text-xs font-semibold text-rose-800 bg-rose-50 border border-rose-200 px-3 py-1 rounded-full">
                  ⚠️ {lang === "nl" ? `${shape === "Heart" ? "Hart" : "Vierkant"} vorm heeft maximaal 1 laag` : `${shape} shape is 1 Tier only`}
                </span>
              )}
            </div>

            {/* Serving Size Selection */}
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-2 flex items-center gap-1.5">
                <Users size={14} className="text-amber-700" />
                {lang === "nl" ? "Taart Formaat / Porties" : "Guest Serving Size Option:"}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div
                  onClick={() => setSizeOption("Small")}
                  className={`p-3.5 border rounded-xl cursor-pointer transition-all ${
                    sizeOption === "Small"
                      ? "bg-amber-50 border-amber-600 ring-2 ring-amber-300 font-bold"
                      : "bg-white border-gray-200 hover:border-amber-300"
                  }`}
                >
                  <span className="block text-sm text-gray-900">{lang === "nl" ? "Klein" : "Small"}</span>
                  <span className="text-xs text-gray-500 block">
                    {lang === "nl" ? "voor 15–18 gasten" : "serves 15–18 guests"}
                  </span>
                </div>
                <div
                  onClick={() => setSizeOption("Medium")}
                  className={`p-3.5 border rounded-xl cursor-pointer transition-all ${
                    sizeOption === "Medium"
                      ? "bg-amber-50 border-amber-600 ring-2 ring-amber-300 font-bold"
                      : "bg-white border-gray-200 hover:border-amber-300"
                  }`}
                >
                  <span className="block text-sm text-gray-900">{lang === "nl" ? "Medium (Standaard)" : "Medium (Standard)"}</span>
                  <span className="text-xs text-gray-500 block">
                    {lang === "nl" ? "voor 20–25 gasten" : "serves 20–25 guests"}
                  </span>
                </div>
                <div
                  onClick={() => setSizeOption("Large")}
                  className={`p-3.5 border rounded-xl cursor-pointer transition-all ${
                    sizeOption === "Large"
                      ? "bg-amber-50 border-amber-600 ring-2 ring-amber-300 font-bold"
                      : "bg-white border-gray-200 hover:border-amber-300"
                  }`}
                >
                  <span className="block text-sm text-gray-900">{lang === "nl" ? "Groot" : "Large"}</span>
                  <span className="text-xs text-gray-500 block">
                    {lang === "nl"
                      ? tiers === 1
                        ? "1 Laag: voor 30–35 gasten"
                        : tiers === 2
                        ? "2 Lagen: voor 50–55 gasten"
                        : "3 Lagen: voor 75–80 gasten"
                      : tiers === 1
                      ? "1 Tier: 30–35 guests"
                      : tiers === 2
                      ? "2 Tier: 50–55 guests"
                      : "3 Tier: 75–80 guests"}
                  </span>
                </div>
              </div>
            </div>

            {/* Tiers Selection (No tiers for Small cakes) */}
            {sizeOption === "Small" ? (
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 font-medium flex items-center justify-between">
                <span>
                  {lang === "nl"
                    ? "Kleine taarten worden standaard als 1 laag gemaakt (geen meervoudige lagen)."
                    : "Small cakes are crafted as a single cake (no tier option for small cakes)."}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-amber-200/70 text-amber-950 font-bold shrink-0">
                  {lang === "nl" ? "Standaard (1 laag)" : "Single Tier"}
                </span>
              </div>
            ) : (
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-2">
                  {lang === "nl" ? "Aantal Lagen (Tiers)" : "Number of Tiers:"}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {customOptions.tiers.map((tItem) => {
                    const isRestricted = (shape === "Heart" || shape === "Square") && tItem.count > 1;
                    const isSelected = tiers === tItem.count;

                    let guestText = lang === "nl"
                      ? "Medium: 20–25 gasten | Groot: 30–35 gasten"
                      : "Medium: 20–25 guests | Large: 30–35 guests";
                    if (tItem.count === 2) {
                      guestText = lang === "nl" ? "2 Lagen: 50–55 gasten" : "2 Tier: 50–55 guests";
                    }
                    if (tItem.count === 3) {
                      guestText = lang === "nl" ? "3 Lagen: 75–80 gasten" : "3 Tier: 75–80 guests";
                    }

                    return (
                      <div
                        key={tItem.count}
                        onClick={() => {
                          if (!isRestricted) setTiers(tItem.count);
                        }}
                        className={`p-4 border rounded-2xl transition-all ${
                          isRestricted
                            ? "opacity-40 bg-gray-100 border-gray-200 cursor-not-allowed"
                            : isSelected
                            ? "bg-amber-50 border-amber-600 shadow-md ring-2 ring-amber-400 cursor-pointer"
                            : "bg-white border-gray-200 hover:border-amber-300 cursor-pointer"
                        }`}
                      >
                        <div className="font-bold text-gray-900 text-base mb-1 flex items-center justify-between">
                          <span>{tItem.count} {tItem.count === 1 ? (lang === "nl" ? "Laag" : "Tier") : (lang === "nl" ? "Lagen" : "Tiers")}</span>
                          <span className="text-xs font-bold text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded">
                            {tItem.multiplier}x
                          </span>
                        </div>
                        <p className="text-xs font-medium text-gray-600">
                          {isRestricted ? (lang === "nl" ? "Niet mogelijk voor " + shape : "Not available for " + shape) : guestText}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 3: Flavors & Fillings per Item 10 */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h3 className="font-bold text-gray-900 text-sm mb-2">{t("builder_sponge_title")}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {customOptions.flavors.map((f) => (
                  <div
                    key={f.name}
                    onClick={() => setFlavor(f.name)}
                    className={`cursor-pointer p-3.5 border rounded-xl flex items-center justify-between text-xs transition-all ${
                      flavor === f.name
                        ? "bg-amber-50 border-amber-600 font-bold text-amber-900 ring-2 ring-amber-300"
                        : "bg-white border-gray-200 hover:border-amber-300"
                    }`}
                  >
                    <span>{getFlavorName(f.name)}</span>
                    <span className="text-amber-800 font-bold">+€{f.price.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-bold text-gray-900 text-sm mb-2">{t("builder_filling_title")}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {customOptions.fillings.map((fl) => (
                  <div
                    key={fl.name}
                    onClick={() => setFilling(fl.name)}
                    className={`cursor-pointer p-3.5 border rounded-xl flex items-center justify-between text-xs transition-all ${
                      filling === fl.name
                        ? "bg-amber-50 border-amber-600 font-bold text-amber-900 ring-2 ring-amber-300"
                        : "bg-white border-gray-200 hover:border-amber-300"
                    }`}
                  >
                    <span>{getFillingName(fl.name)}</span>
                    <span className="text-amber-800 font-bold">+€{fl.price.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Frosting & Rainbow Sprinkles Topping per Item 10 */}
        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h3 className="font-bold text-gray-900 text-sm mb-2">{t("builder_frosting_title")}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {customOptions.frostings.map((fr) => (
                  <div
                    key={fr.name}
                    onClick={() => setFrosting(fr.name)}
                    className={`cursor-pointer p-3.5 border rounded-xl flex items-center justify-between text-xs transition-all ${
                      frosting === fr.name
                        ? "bg-amber-50 border-amber-600 font-bold text-amber-900 ring-2 ring-amber-300"
                        : "bg-white border-gray-200 hover:border-amber-300"
                    }`}
                  >
                    <span>{getFrostingName(fr.name)}</span>
                    <span className="text-amber-800 font-bold">+€{fr.price.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-bold text-gray-900 text-sm mb-2">{t("builder_toppings_title")}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {customOptions.toppings.map((top) => {
                  const active = selectedToppings.includes(top.name);
                  return (
                    <div
                      key={top.name}
                      onClick={() => toggleTopping(top.name)}
                      className={`cursor-pointer p-3.5 border rounded-xl flex items-center justify-between text-xs transition-all ${
                        active
                          ? "bg-amber-100 border-amber-600 font-bold text-amber-900 ring-2 ring-amber-300"
                          : "bg-white border-gray-200 hover:border-amber-300"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {active && <Check className="w-3.5 h-3.5 text-amber-700" />} {getToppingName(top.name)}
                      </span>
                      <span className="text-amber-800 font-bold">+€{top.price.toFixed(2)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Photo & Board Message */}
        {step === 5 && (
          <div className="space-y-4">
            <h3 className="font-bold text-gray-900 text-lg">
              {lang === "nl" ? "Boodschap & Foto Upload" : "Message & Photo Reference"}
            </h3>
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                {t("builder_message_title")}
              </label>
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={lang === "nl" ? "bijv. Fijne 30e Verjaardag Sarah!" : "e.g. Happy 30th Birthday Sarah!"}
                className="w-full text-sm px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                {lang === "nl" ? "Kleurthema / Stijl" : "Color Theme Preference"}
              </label>
              <input
                type="text"
                value={colorTheme}
                onChange={(e) => setColorTheme(e.target.value)}
                placeholder={lang === "nl" ? "bijv. Pastelroze, Roségoud & Crème" : "e.g. Pastel Pink, Rose Gold & Cream"}
                className="w-full text-sm px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>

            <ImageUploadField
              label={t("builder_upload_hint")}
              value={referenceImage}
              onChange={setReferenceImage}
              folder="custom-cakes"
              placeholder={lang === "nl" ? "Plak URL of kies een foto van uw computer" : "Paste URL or choose from desktop"}
              helperText={
                lang === "nl"
                  ? "Kies een voorbeeldfoto vanaf uw computer (opgeslagen in Cloudinary) of verwijder deze handmatig."
                  : "Choose a reference photo from your desktop (saved to Cloudinary) or delete it anytime."
              }
            />
          </div>
        )}
      </div>

      {/* Navigation Buttons Footer */}
      <div className="flex items-center justify-between border-t border-[#eadadd] pt-6 mt-6">
        {step > 1 ? (
          <button
            onClick={() => setStep((s) => s - 1)}
            className="px-5 py-2.5 border border-[#cfaeb8] text-[#57313f] hover:bg-[#f5e4e6] rounded-full font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" /> {t("builder_back")}
          </button>
        ) : (
          <div />
        )}

        {step < 5 ? (
          <button
            onClick={() => setStep((s) => s + 1)}
            className="px-6 py-2.5 bg-[#57313f] hover:bg-[#85465b] text-white rounded-full font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
          >
            {t("builder_next")} <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handleFinish}
            className="px-8 py-3 bg-[#57313f] hover:bg-[#85465b] text-white rounded-full font-bold text-xs sm:text-sm flex items-center gap-2 transition-all hover:-translate-y-0.5 cursor-pointer"
          >
            <Check className="w-4 h-4" /> {t("builder_add_cart")} (€{totalPrice.toFixed(2)})
          </button>
        )}
      </div>
    </div>
  );
};
