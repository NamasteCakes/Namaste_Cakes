import React, { useState } from "react";
import { Sparkles, Check, ChevronRight, ChevronLeft, Upload, Cake, Image as ImageIcon } from "lucide-react";
import { CustomCakeOptions, CustomCakeSpecs } from "../types";

interface StepCakeBuilderProps {
  customOptions: CustomCakeOptions;
  onAddToCart: (customSpecs: CustomCakeSpecs, calculatedPrice: number) => void;
}

export const StepCakeBuilder: React.FC<StepCakeBuilderProps> = ({
  customOptions,
  onAddToCart,
}) => {
  const [step, setStep] = useState(1);
  const [shape, setShape] = useState(customOptions.shapes[0] || "Round");
  const [tiers, setTiers] = useState(1);
  const [flavor, setFlavor] = useState(customOptions.flavors[0]?.name || "Rich Chocolate Fudge Sponge");
  const [filling, setFilling] = useState(customOptions.fillings[0]?.name || "Fresh Raspberry Compote");
  const [frosting, setFrosting] = useState(customOptions.frostings[0]?.name || "Swiss Meringue Buttercream");
  const [colorTheme, setColorTheme] = useState("Pastel Pink & Gold");
  const [selectedToppings, setSelectedToppings] = useState<string[]>(["Fresh Organic Berries (Strawberry & Blackberry)"]);
  const [message, setMessage] = useState("Happy Celebration!");
  const [referenceImage, setReferenceImage] = useState<string>("");

  // Calculate pricing
  const baseFlavorPrice = customOptions.flavors.find((f) => f.name === flavor)?.price || 20;
  const fillingPrice = customOptions.fillings.find((f) => f.name === filling)?.price || 8;
  const frostingPrice = customOptions.frostings.find((f) => f.name === frosting)?.price || 10;
  const tierObj = customOptions.tiers.find((t) => t.count === tiers) || { multiplier: 1.0 };
  
  const toppingsTotal = selectedToppings.reduce((sum, tName) => {
    const tItem = customOptions.toppings.find((t) => t.name === tName);
    return sum + (tItem?.price || 5);
  }, 0);

  const totalPrice = Number(((baseFlavorPrice + fillingPrice + frostingPrice + toppingsTotal) * tierObj.multiplier).toFixed(2));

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
      colorTheme,
      toppings: selectedToppings,
      message,
      referenceImage: referenceImage || undefined,
    };
    onAddToCart(specs, totalPrice);
  };

  return (
    <div className="bg-white border border-amber-200 rounded-3xl p-4 sm:p-8 shadow-xl max-w-4xl mx-auto my-8">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-6">
        <div>
          <span className="text-xs font-bold text-amber-600 uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-4 h-4" /> UpCake App Designer Studio
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
            Design Your Custom Dream Cake
          </h2>
        </div>
        <div className="text-right">
          <span className="text-xs text-gray-500 block">Total Estimated Price</span>
          <span className="text-xl sm:text-2xl font-extrabold text-amber-800">
            €{totalPrice.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Progress Steps Header */}
      <div className="flex items-center justify-between mb-8 overflow-x-auto pb-2">
        {["1. Base & Shape", "2. Tiers & Weight", "3. Flavor & Filling", "4. Frosting & Toppings", "5. Photo & Message"].map((title, index) => {
          const stepNum = index + 1;
          const isActive = step === stepNum;
          const isDone = step > stepNum;
          return (
            <div
              key={title}
              onClick={() => setStep(stepNum)}
              className="cursor-pointer flex items-center gap-2 shrink-0 px-2"
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                  isActive
                    ? "bg-amber-600 text-white ring-4 ring-amber-100"
                    : isDone
                    ? "bg-emerald-600 text-white"
                    : "bg-gray-100 text-gray-400"
                }`}
              >
                {isDone ? <Check className="w-4 h-4" /> : stepNum}
              </div>
              <span className={`text-xs font-semibold ${isActive ? "text-amber-900" : "text-gray-500"}`}>
                {title}
              </span>
            </div>
          );
        })}
      </div>

      {/* Step Contents */}
      <div className="min-h-[280px]">
        {/* Step 1: Shape */}
        {step === 1 && (
          <div className="space-y-4">
            <h3 className="font-bold text-gray-900 text-lg">Choose Cake Base Shape</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {customOptions.shapes.map((s) => (
                <div
                  key={s}
                  onClick={() => setShape(s)}
                  className={`cursor-pointer p-4 border rounded-2xl text-center transition-all flex flex-col items-center gap-2 ${
                    shape === s
                      ? "bg-amber-50 border-amber-600 shadow-md ring-2 ring-amber-400"
                      : "bg-white border-gray-200 hover:border-amber-300"
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center text-amber-700">
                    <Cake className="w-6 h-6" />
                  </div>
                  <span className="font-bold text-gray-900 text-sm">{s}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Tiers */}
        {step === 2 && (
          <div className="space-y-4">
            <h3 className="font-bold text-gray-900 text-lg">Select Number of Tiers & Servings</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {customOptions.tiers.map((t) => (
                <div
                  key={t.count}
                  onClick={() => setTiers(t.count)}
                  className={`cursor-pointer p-5 border rounded-2xl transition-all ${
                    tiers === t.count
                      ? "bg-amber-50 border-amber-600 shadow-md ring-2 ring-amber-400"
                      : "bg-white border-gray-200 hover:border-amber-300"
                  }`}
                >
                  <div className="font-bold text-gray-900 text-lg mb-1">
                    {t.count} {t.count === 1 ? "Tier (Standard)" : "Tiers"}
                  </div>
                  <p className="text-xs text-gray-600 mb-2">
                    Serves approx. {t.count === 1 ? "10-15" : t.count === 2 ? "25-35" : "50-70"} guests
                  </p>
                  <span className="text-xs font-bold text-amber-700">
                    {t.multiplier}x Base Multiplier
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Flavors & Fillings */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h3 className="font-bold text-gray-900 text-sm mb-2">Select Cake Sponge Flavor</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {customOptions.flavors.map((f) => (
                  <div
                    key={f.name}
                    onClick={() => setFlavor(f.name)}
                    className={`cursor-pointer p-3 border rounded-xl flex items-center justify-between text-xs transition-all ${
                      flavor === f.name
                        ? "bg-amber-50 border-amber-600 font-bold text-amber-900"
                        : "bg-white border-gray-200 hover:border-amber-300"
                    }`}
                  >
                    <span>{f.name}</span>
                    <span className="text-amber-800 font-bold">+€{f.price.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-bold text-gray-900 text-sm mb-2">Select Internal Filling</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {customOptions.fillings.map((fl) => (
                  <div
                    key={fl.name}
                    onClick={() => setFilling(fl.name)}
                    className={`cursor-pointer p-3 border rounded-xl flex items-center justify-between text-xs transition-all ${
                      filling === fl.name
                        ? "bg-amber-50 border-amber-600 font-bold text-amber-900"
                        : "bg-white border-gray-200 hover:border-amber-300"
                    }`}
                  >
                    <span>{fl.name}</span>
                    <span className="text-amber-800 font-bold">+€{fl.price.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Frosting & Toppings */}
        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h3 className="font-bold text-gray-900 text-sm mb-2">Outer Frosting Style</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {customOptions.frostings.map((fr) => (
                  <div
                    key={fr.name}
                    onClick={() => setFrosting(fr.name)}
                    className={`cursor-pointer p-3 border rounded-xl flex items-center justify-between text-xs transition-all ${
                      frosting === fr.name
                        ? "bg-amber-50 border-amber-600 font-bold text-amber-900"
                        : "bg-white border-gray-200 hover:border-amber-300"
                    }`}
                  >
                    <span>{fr.name}</span>
                    <span className="text-amber-800 font-bold">+€{fr.price.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-bold text-gray-900 text-sm mb-2">Decorations & Toppings (Select Multiple)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {customOptions.toppings.map((top) => {
                  const active = selectedToppings.includes(top.name);
                  return (
                    <div
                      key={top.name}
                      onClick={() => toggleTopping(top.name)}
                      className={`cursor-pointer p-3 border rounded-xl flex items-center justify-between text-xs transition-all ${
                        active
                          ? "bg-amber-100 border-amber-600 font-bold text-amber-900"
                          : "bg-white border-gray-200 hover:border-amber-300"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {active && <Check className="w-3.5 h-3.5 text-amber-700" />} {top.name}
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
            <h3 className="font-bold text-gray-900 text-lg">Personalization & Photo Reference</h3>
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Custom Message on Cake Board / Ribbon
              </label>
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="e.g. Happy 30th Birthday Sarah!"
                className="w-full text-sm px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Color Theme / Style Preference
              </label>
              <input
                type="text"
                value={colorTheme}
                onChange={(e) => setColorTheme(e.target.value)}
                placeholder="e.g. Pastel Pink, Rose Gold & Cream"
                className="w-full text-sm px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Custom Photo Print URL / Reference Image
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={referenceImage}
                  onChange={(e) => setReferenceImage(e.target.value)}
                  placeholder="Paste image URL or photo reference link"
                  className="flex-1 text-xs px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <p className="text-[11px] text-gray-500 mt-1">
                For edible photo print cakes, provide your image link above or upload it to our bakery team.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Footer Controls */}
      <div className="flex items-center justify-between border-t border-gray-100 pt-6 mt-8">
        {step > 1 ? (
          <button
            onClick={() => setStep(step - 1)}
            className="px-4 py-2.5 border border-gray-300 hover:bg-gray-50 rounded-xl text-xs font-bold text-gray-700 flex items-center gap-1 transition"
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
        ) : (
          <div></div>
        )}

        {step < 5 ? (
          <button
            onClick={() => setStep(step + 1)}
            className="px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md transition"
          >
            Next Step <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handleFinish}
            className="px-6 py-2.5 bg-gray-900 hover:bg-gray-800 text-white rounded-xl text-xs font-extrabold flex items-center gap-2 shadow-lg transition"
          >
            <Sparkles className="w-4 h-4 text-amber-400" /> Add Custom Cake to Cart (€{totalPrice.toFixed(2)})
          </button>
        )}
      </div>
    </div>
  );
};
