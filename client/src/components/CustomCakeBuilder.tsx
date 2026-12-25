import React, { useState, useEffect } from "react";
import { Sparkles, Calendar, Layers, Check, Info, PhoneCall } from "lucide-react";
import { CustomCakeOptions, CustomCakeSpecs } from "../types";

interface CustomCakeBuilderProps {
  customOptions: CustomCakeOptions;
  onAddToCart: (item: any) => void;
}

export default function CustomCakeBuilder({ customOptions, onAddToCart }: CustomCakeBuilderProps) {
  // Configurator state
  const [shape, setShape] = useState("Round");
  const [tiers, setTiers] = useState(1);
  const [flavor, setFlavor] = useState("");
  const [filling, setFilling] = useState("");
  const [frosting, setFrosting] = useState("");
  const [colorTheme, setColorTheme] = useState("Classic Pastel Cream");
  const [selectedToppings, setSelectedToppings] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [callbackRequested, setCallbackRequested] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  // Initialize selections with default values
  useEffect(() => {
    if (customOptions) {
      if (customOptions.flavors?.length > 0) setFlavor(customOptions.flavors[0].name);
      if (customOptions.fillings?.length > 0) setFilling(customOptions.fillings[0].name);
      if (customOptions.frostings?.length > 0) setFrosting(customOptions.frostings[0].name);
    }
  }, [customOptions]);

  // Enforce 1 Tier limit for Heart and Square shapes
  useEffect(() => {
    if ((shape === "Heart" || shape === "Square") && tiers > 1) {
      setTiers(1);
    }
  }, [shape]);

  // Pricing calculations
  const calculatePriceBreakdown = () => {
    const spongeObj = customOptions.flavors.find((f) => f.name === flavor) || { price: 20 };
    const tierMultiplier = customOptions.tiers.find((t) => t.count === tiers)?.multiplier || 1.0;
    const fillingObj = customOptions.fillings.find((fi) => fi.name === filling) || { price: 0 };
    const frostingObj = customOptions.frostings.find((fr) => fr.name === frosting) || { price: 0 };
    
    let toppingsPrice = 0;
    selectedToppings.forEach((topName) => {
      const topObj = customOptions.toppings.find((t) => t.name === topName);
      if (topObj) toppingsPrice += topObj.price;
    });

    const spongeComponent = spongeObj.price * tierMultiplier;
    const total = spongeComponent + fillingObj.price + frostingObj.price + toppingsPrice;

    return {
      spongePrice: spongeObj.price,
      spongeComponent: Number(spongeComponent.toFixed(2)),
      tierMultiplier,
      fillingPrice: fillingObj.price,
      frostingPrice: frostingObj.price,
      toppingsPrice,
      total: Number(total.toFixed(2)),
    };
  };

  const prices = calculatePriceBreakdown();

  const handleToppingToggle = (toppingName: string) => {
    setSelectedToppings((prev) =>
      prev.includes(toppingName)
        ? prev.filter((t) => t !== toppingName)
        : [...prev, toppingName]
    );
  };

  const handleAddToCart = () => {
    const specs: CustomCakeSpecs = {
      shape,
      tiers,
      flavor,
      filling,
      frosting,
      colorTheme,
      toppings: selectedToppings,
      message,
    };

    const cartItem = {
      id: "custom-" + Date.now(),
      name: `Custom ${shape} Masterpiece (${tiers} Tier)`,
      price: prices.total,
      quantity: 1,
      image: "https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=600&q=80",
      isCustom: true,
      customSpecs: specs,
      notes: specialInstructions,
      callbackRequested,
    };

    onAddToCart(cartItem);
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
    }, 4000);
  };

  // Render simulated cake visualizer based on selections
  const renderCakeVisual = () => {
    const sizeClasses = ["w-32 h-10", "w-44 h-12", "w-56 h-14"];
    const tierLayers = Array.from({ length: tiers }).map((_, i) => i).reverse();

    // Determine frosting preview color
    let frostingBg = "bg-rose-50 border-rose-200";
    if (frosting.includes("Chocolate")) frostingBg = "bg-amber-900 border-amber-950";
    else if (frosting.includes("Cheese")) frostingBg = "bg-yellow-50/90 border-yellow-100";
    else if (frosting.includes("Fondant")) frostingBg = "bg-pink-100 border-pink-200";

    return (
      <div className="relative h-64 bg-amber-100/30 border border-amber-200/50 rounded-2xl flex flex-col justify-end items-center p-6 shadow-inner overflow-hidden">
        
        {/* Sparkle details */}
        <div className="absolute top-4 right-4 text-pink-500 animate-pulse">
          <Sparkles size={20} />
        </div>
        
        {/* Dynamic shape banner */}
        <div className="absolute top-3 left-3 px-3 py-1 bg-amber-950 text-white rounded-full text-[10px] font-mono uppercase tracking-wider font-semibold">
          {shape} • {tiers} Tier
        </div>

        {/* Floating Toppings Indicator */}
        {selectedToppings.length > 0 && (
          <div className="absolute top-12 left-3 max-w-[150px] space-y-1">
            {selectedToppings.slice(0, 3).map((top, idx) => (
              <span key={idx} className="block text-[9px] bg-pink-100 text-pink-800 px-1.5 py-0.5 rounded-full font-medium truncate">
                ✨ {top}
              </span>
            ))}
            {selectedToppings.length > 3 && (
              <span className="block text-[8px] text-amber-900/60 pl-1.5">+{selectedToppings.length - 3} more decoration(s)</span>
            )}
          </div>
        )}

        {/* Render stacked tiers */}
        <div className="flex flex-col items-center justify-end z-10 w-full relative">
          
          {/* Top frosting message placeholder */}
          {message && (
            <div className="absolute top-[-30px] bg-pink-600 text-white px-3 py-1 rounded-full text-[10px] font-semibold text-center max-w-[180px] shadow-sm animate-bounce">
              ✍️ "{message}"
            </div>
          )}

          {tierLayers.map((layerIndex, idx) => {
            const sizeClass = sizeClasses[layerIndex];
            const isTop = idx === 0;

            return (
              <div
                key={layerIndex}
                className={`${sizeClass} ${frostingBg} border-t-4 border-2 rounded-xl flex items-center justify-center transition-all duration-300 relative`}
                style={{
                  transform: `scale(${1 - layerIndex * 0.05})`,
                  marginBottom: "-4px"
                }}
              >
                {/* Visual drip layers */}
                <div className="absolute bottom-0 inset-x-0 h-2 bg-black/10 rounded-b-xl"></div>
                
                {isTop && selectedToppings.length > 0 && (
                  <div className="absolute -top-3 inset-x-0 flex justify-center gap-1">
                    <span className="text-xs animate-bounce">🍒</span>
                    <span className="text-xs animate-bounce [animation-delay:0.2s]">🍓</span>
                    <span className="text-xs animate-bounce [animation-delay:0.4s]">🌸</span>
                  </div>
                )}

                <span className="text-[10px] text-white/90 font-mono drop-shadow font-semibold">
                  Tier {layerIndex + 1}
                </span>
              </div>
            );
          })}

          {/* Golden Stand */}
          <div className="w-64 h-3 bg-amber-500 rounded-full shadow border-b border-amber-600 mt-1"></div>
          <div className="w-24 h-4 bg-amber-600/80 rounded-b-xl"></div>
        </div>

        {/* Background visual graphics */}
        <div className="absolute bottom-0 inset-x-0 h-10 bg-amber-200/20 rounded-b-2xl"></div>
      </div>
    );
  };

  return (
    <div className="bg-amber-50/40 p-4 sm:p-6 rounded-3xl border border-amber-100">
      
      {/* Title */}
      <div className="text-center max-w-xl mx-auto mb-10">
        <span className="text-xs font-bold tracking-widest text-pink-600 uppercase font-mono">Interactive Studio</span>
        <h2 className="text-3xl font-serif font-bold text-amber-950 mt-1">Gourmet Custom Cake Builder</h2>
        <p className="text-sm text-amber-900/70 mt-2">
          Design your sweet dream slice step-by-step. Adjust tiers, textures, premium fillings, and finishes with direct live pricing and expert consultation triggers.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Live Visualizer & Price Card */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          
          <h3 className="text-sm font-semibold text-amber-950 uppercase tracking-wider mb-2">🍰 Your Design Preview</h3>
          {renderCakeVisual()}

          {/* Pricing Summary Card */}
          <div className="bg-white border border-amber-100 rounded-3xl p-5 shadow-sm space-y-4">
            <h4 className="font-serif font-semibold text-base text-amber-950">Price Breakdown Estimate</h4>
            
            <div className="space-y-2 text-sm text-amber-900/80 border-b border-amber-100/60 pb-3">
              <div className="flex justify-between">
                <span>Sponge Base Price</span>
                <span className="font-medium">${prices.spongePrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tier Scale Multiplier</span>
                <span className="font-medium">x{prices.tierMultiplier}</span>
              </div>
              <div className="flex justify-between pl-3 text-xs text-amber-900/60 border-l border-amber-200">
                <span>Subtotal (Sponge + Tiers)</span>
                <span>${prices.spongeComponent.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Filling Selection</span>
                <span className="font-medium">+${prices.fillingPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Frosting / Coating Choice</span>
                <span className="font-medium">+${prices.frostingPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Premium Toppings ({selectedToppings.length})</span>
                <span className="font-medium">+${prices.toppingsPrice.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-1">
              <span className="text-base font-serif font-semibold text-amber-950">Estimated Total Price</span>
              <span className="text-2xl font-serif font-bold text-pink-600">${prices.total.toFixed(2)}</span>
            </div>

            <div className="p-3 bg-pink-50 text-[11px] text-pink-800 rounded-xl flex items-start gap-2">
              <Info size={14} className="shrink-0 mt-0.5 text-pink-600" />
              <span>
                <strong>Allergy Note:</strong> Prices include complimentary ingredient consultations. You can request eggless, organic flour, or dairy-free replacements in the special instruction prompt.
              </span>
            </div>

            {/* Success Popup */}
            {isAdded && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-xl text-center text-green-800 text-xs font-semibold animate-bounce">
                🎉 Cake added to your Shopping Cart! View cart to checkout.
              </div>
            )}

            {/* Action Buttons */}
            <button
              onClick={handleAddToCart}
              className="w-full py-3.5 bg-pink-600 hover:bg-pink-700 text-white font-bold text-sm rounded-xl transition-all shadow-md shadow-pink-100 hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
            >
              Add Custom Cake to Cart
            </button>
          </div>

        </div>

        {/* Right Side: Step-by-Step Configurator Options */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-amber-100 p-5 sm:p-6 space-y-8">
          
          {/* Step 1: Shape */}
          <div>
            <span className="text-xs font-bold text-pink-600 uppercase font-mono tracking-wider">Step 1</span>
            <h3 className="font-serif font-semibold text-lg text-amber-950 mt-0.5">Select Cake Shape</h3>
            <div className="grid grid-cols-3 gap-3 mt-3">
              {customOptions.shapes.map((s) => (
                <button
                  key={s}
                  onClick={() => setShape(s)}
                  className={`py-3.5 px-2 rounded-xl text-xs sm:text-sm font-semibold border-2 transition-all cursor-pointer ${
                    shape === s
                      ? "border-pink-600 bg-pink-50 text-pink-700 shadow-sm"
                      : "border-amber-100 bg-amber-50/20 text-amber-900 hover:bg-amber-100/30"
                  }`}
                >
                  <span className="block font-bold">{s}</span>
                  <span className="block text-[10px] opacity-75 mt-0.5">
                    {s === "Round" ? "1, 2 or 3 Tiers" : "1 Tier Only"}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Tiers & Servings */}
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-pink-600 uppercase font-mono tracking-wider">Step 2</span>
              {(shape === "Heart" || shape === "Square") && (
                <span className="text-[11px] font-semibold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                  ⚠️ Heart & Square shapes are available in 1 Tier only
                </span>
              )}
            </div>
            <h3 className="font-serif font-semibold text-lg text-amber-950 mt-0.5">Select Tiers & Guest Servings</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
              {customOptions.tiers.map((t) => {
                const isRestricted = (shape === "Heart" || shape === "Square") && t.count > 1;
                const isSelected = tiers === t.count;
                
                let guestText = "Small: 15-18 guests | Large: 30-35 guests";
                if (t.count === 2) guestText = "2 Tier: 50-55 guests";
                if (t.count === 3) guestText = "3 Tier: 75-80 guests";

                return (
                  <button
                    key={t.count}
                    disabled={isRestricted}
                    onClick={() => setTiers(t.count)}
                    className={`py-3 px-3 rounded-xl border-2 text-left transition-all flex flex-col justify-between ${
                      isRestricted
                        ? "opacity-40 bg-gray-100 border-gray-200 cursor-not-allowed text-gray-400"
                        : isSelected
                        ? "border-pink-600 bg-pink-50 text-pink-700 shadow-sm cursor-pointer"
                        : "border-amber-100 bg-amber-50/20 text-amber-900 hover:bg-amber-100/30 cursor-pointer"
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-sm font-bold">{t.count} Tier{t.count > 1 ? "s" : ""}</span>
                      <span className="text-[10px] font-mono bg-white/80 px-1.5 py-0.5 rounded text-amber-900 font-semibold border border-amber-200">
                        x{t.multiplier}
                      </span>
                    </div>
                    <span className="text-[11px] mt-2 font-medium opacity-90">
                      {isRestricted ? "N/A for " + shape : guestText}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Sponge Flavor */}
          <div>
            <span className="text-xs font-bold text-pink-600 uppercase font-mono tracking-wider">Step 3</span>
            <h3 className="font-serif font-semibold text-lg text-amber-950 mt-0.5">Select Baked Sponge Sponge</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
              {customOptions.flavors.map((f) => (
                <button
                  key={f.name}
                  onClick={() => setFlavor(f.name)}
                  className={`p-3.5 rounded-xl text-xs sm:text-sm border-2 text-left transition-all flex justify-between items-center cursor-pointer ${
                    flavor === f.name
                      ? "border-pink-600 bg-pink-50 text-pink-700 shadow-sm"
                      : "border-amber-100 bg-amber-50/20 text-amber-900 hover:bg-amber-100/30"
                  }`}
                >
                  <span className="font-medium pr-2 leading-snug">{f.name}</span>
                  <span className="font-bold text-pink-600 text-xs shrink-0">${f.price.toFixed(0)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Step 4: Filling */}
          <div>
            <span className="text-xs font-bold text-pink-600 uppercase font-mono tracking-wider">Step 4</span>
            <h3 className="font-serif font-semibold text-lg text-amber-950 mt-0.5">Choose Flavor Filling Layer</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
              {customOptions.fillings.map((fi) => (
                <button
                  key={fi.name}
                  onClick={() => setFilling(fi.name)}
                  className={`p-3.5 rounded-xl text-xs sm:text-sm border-2 text-left transition-all flex justify-between items-center cursor-pointer ${
                    filling === fi.name
                      ? "border-pink-600 bg-pink-50 text-pink-700 shadow-sm"
                      : "border-amber-100 bg-amber-50/20 text-amber-900 hover:bg-amber-100/30"
                  }`}
                >
                  <span className="font-medium pr-2 leading-snug">{fi.name}</span>
                  <span className="font-bold text-pink-600 text-xs shrink-0">+${fi.price.toFixed(0)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Step 5: Frosting Style */}
          <div>
            <span className="text-xs font-bold text-pink-600 uppercase font-mono tracking-wider">Step 5</span>
            <h3 className="font-serif font-semibold text-lg text-amber-950 mt-0.5">Buttercream / Frosting Coat</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
              {customOptions.frostings.map((fr) => (
                <button
                  key={fr.name}
                  onClick={() => setFrosting(fr.name)}
                  className={`p-3.5 rounded-xl text-xs sm:text-sm border-2 text-left transition-all flex justify-between items-center cursor-pointer ${
                    frosting === fr.name
                      ? "border-pink-600 bg-pink-50 text-pink-700 shadow-sm"
                      : "border-amber-100 bg-amber-50/20 text-amber-900 hover:bg-amber-100/30"
                  }`}
                >
                  <span className="font-medium pr-2 leading-snug">{fr.name}</span>
                  <span className="font-bold text-pink-600 text-xs shrink-0">+${fr.price.toFixed(0)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Step 6: Toppings & Accents */}
          <div>
            <span className="text-xs font-bold text-pink-600 uppercase font-mono tracking-wider">Step 6</span>
            <h3 className="font-serif font-semibold text-lg text-amber-950 mt-0.5">Select Toppings & Decorations</h3>
            <p className="text-[11px] text-amber-900/50 mt-0.5">Select as many decorations as you wish to load up your design.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
              {customOptions.toppings.map((top) => {
                const isSelected = selectedToppings.includes(top.name);
                return (
                  <button
                    key={top.name}
                    onClick={() => handleToppingToggle(top.name)}
                    className={`p-3.5 rounded-xl text-xs sm:text-sm border-2 text-left transition-all flex justify-between items-center cursor-pointer ${
                      isSelected
                        ? "border-pink-600 bg-pink-50 text-pink-700 shadow-sm"
                        : "border-amber-100 bg-amber-50/20 text-amber-900 hover:bg-amber-100/30"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                        isSelected ? "bg-pink-600 text-white border-pink-600" : "border-amber-300"
                      }`}>
                        {isSelected && <Check size={10} />}
                      </div>
                      <span className="font-medium leading-snug">{top.name}</span>
                    </div>
                    <span className="font-bold text-pink-600 text-xs shrink-0">+${top.price.toFixed(0)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 7: Inscriptions & Special requests */}
          <div className="space-y-4 pt-4 border-t border-amber-100">
            <span className="text-xs font-bold text-pink-600 uppercase font-mono tracking-wider">Step 7</span>
            
            {/* Color Theme */}
            <div>
              <label className="block text-xs font-semibold text-amber-950 mb-1">Color Theme Spec (e.g. Lavender, Sky Blue)</label>
              <input
                type="text"
                value={colorTheme}
                onChange={(e) => setColorTheme(e.target.value)}
                placeholder="Classic pastel pinks and vanilla white..."
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-amber-50/20 border border-amber-200 focus:border-pink-300 focus:outline-none focus:ring-1 focus:ring-pink-300 rounded-xl text-amber-950"
              />
            </div>

            {/* Inscription message */}
            <div>
              <label className="block text-xs font-semibold text-amber-950 mb-1">Written Message on Cake (Frosting Script)</label>
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Happy Birthday Sarah!"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-amber-50/20 border border-amber-200 focus:border-pink-300 focus:outline-none focus:ring-1 focus:ring-pink-300 rounded-xl text-amber-950 font-medium placeholder:text-amber-900/35"
              />
            </div>

            {/* Special Instructions */}
            <div>
              <label className="block text-xs font-semibold text-amber-950 mb-1">Dietary Accommodations & Decorator Requests</label>
              <textarea
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                rows={3}
                placeholder="Please make this cake EGGLESS. Can we have extra piping on the bottom tier?"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-amber-50/20 border border-amber-200 focus:border-pink-300 focus:outline-none focus:ring-1 focus:ring-pink-300 rounded-xl text-amber-950 placeholder:text-amber-900/35"
              />
            </div>

            {/* Consultation Callback Request */}
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3">
              <input
                type="checkbox"
                id="callback"
                checked={callbackRequested}
                onChange={(e) => setCallbackRequested(e.target.checked)}
                className="mt-1 accent-pink-600 rounded"
              />
              <label htmlFor="callback" className="text-xs text-amber-950 cursor-pointer">
                <strong className="block text-sm text-pink-700 font-serif font-semibold flex items-center gap-1">
                  <PhoneCall size={14} /> Request Callback & Design Consultation
                </strong>
                Check this box if your design is highly complex or for a grand celebration. One of our master decorators will call you within 24 hours to review drawings, custom shapes, and flavor samplers.
              </label>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
