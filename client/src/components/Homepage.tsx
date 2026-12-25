import React, { useState } from "react";
import { Star, ArrowRight, Heart, Sparkles, MapPin, Phone, Clock, ChevronLeft, ChevronRight, Cake, Package, CalendarCheck, ShieldCheck } from "lucide-react";
import { Product, HomepageContent } from "../types";
import { useLanguage } from "../context/LanguageContext";
import { getLocalizedProductName, getLocalizedProductDesc } from "../utils/productTranslation";

interface HomepageProps {
  homepageContent: HomepageContent;
  products: Product[];
  onNavigateToBuilder: () => void;
  onNavigateToBrowse: () => void;
}

export default function Homepage({ homepageContent, products, onNavigateToBuilder, onNavigateToBrowse }: HomepageProps) {
  const { t, lang } = useLanguage();
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Filter 3 best rated products as featured
  const featuredCakes = [...products]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 3);

  const testimonials = [
    {
      name: "Victoria & Robert S.",
      role: lang === "nl" ? "Bruidspaar (Amsterdam)" : "Wedding Couple (Amsterdam)",
      text: lang === "nl"
        ? "Onze 3-laags lavendel & citroen bruidstaart op maat was het absolute hoogtepunt van de receptie! Niet alleen adembenemend mooi gedecoreerd, maar de vanillebiscuit was ongelooflijk luchtig en vers. Een waar kunstwerk!"
        : "Our 3-tier lavender & lemon custom wedding cake was the absolute star of the reception! Not only was the hand-piped frosting breathtaking, but guests couldn't stop raving about how moist the vanilla bean sponge was. Truly a masterpiece!",
      stars: 5,
    },
    {
      name: "Marcus Green",
      role: lang === "nl" ? "Vader (Utrecht)" : "Birthday Dad (Utrecht)",
      text: lang === "nl"
        ? "De eivrije bento taart voor de verjaardag van onze dochter was fantastisch. Heerlijke chocoladesmaak en perfect binnen 24 uur opgehaald. Namaste Cake is een echte aanrader!"
        : "The eggless bento cake we ordered for our daughter's birthday was fantastic. Finding eggless and allergen-safe options that taste this rich and decadent is usually impossible. Highly recommend Namaste Cake!",
      stars: 5,
    },
    {
      name: "Helena Rostova",
      role: lang === "nl" ? "Evenementen Planner (Rotterdam)" : "Gourmet Event Planner (Rotterdam)",
      text: lang === "nl"
        ? "Als evenementencoördinator eis ik perfectie. Namaste Cake levert altijd op tijd met liefde gebakken bento-taarten en spectaculaire maatwerk feesttaarten."
        : "As an event coordinator, I require perfection. Namaste Cake delivers pristine, beautifully packaged cupcakes and custom celebration cakes every single time.",
      stars: 5,
    },
  ];

  const nextTestimonial = () => {
    setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setActiveTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <div className="space-y-16">
      
      {/* 1. HERO BANNER */}
      <div className="relative rounded-[40px] overflow-hidden bg-gradient-to-r from-amber-50/90 via-pink-50/70 to-amber-100/60 border border-amber-200/70 p-8 sm:p-12 lg:p-16 flex flex-col lg:flex-row items-center gap-10 shadow-sm">
        
        {/* Floating sparkles */}
        <div className="absolute top-8 left-8 text-pink-600/40 animate-pulse">
          <Sparkles size={24} />
        </div>

        {/* Hero Left Content */}
        <div className="flex-1 space-y-6 text-center lg:text-left z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-pink-100 text-pink-700 rounded-full text-xs font-mono tracking-wider font-bold">
            <Heart size={12} className="fill-current" />
            {t("brand_tagline")}
          </div>
          
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-black text-amber-950 leading-tight">
            {t("brand_tagline")}
          </h1>
          
          <p className="text-sm sm:text-base text-amber-900/80 leading-relaxed max-w-xl">
            {lang === "nl"
              ? "Ontdek onze verrukkelijke handgemaakte taarten op maat en schattige kant-en-klare bento taartjes. Dagelijks vers gebakken met liefde in Nederland."
              : "Indulge in our exquisite hand-baked custom cakes and adorable off-the-shelf bento celebration cakes. Baked fresh daily with love in the Netherlands."}
          </p>

          {/* TWO PRIMARY ORDERING CHOICES (Item 9 from sheet) */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
            <button
              onClick={onNavigateToBuilder}
              className="px-6 py-3.5 bg-rose-700 hover:bg-rose-800 text-white font-bold text-sm rounded-xl transition-all shadow-md shadow-rose-200 hover:scale-[1.01] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Cake size={18} />
              {t("option_custom_btn")}
              <ArrowRight size={16} />
            </button>
            <button
              onClick={onNavigateToBrowse}
              className="px-6 py-3.5 bg-white hover:bg-amber-50 text-amber-950 border border-amber-300 font-bold text-sm rounded-xl transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.01]"
            >
              <Package size={18} className="text-amber-700" />
              {t("option_bento_btn")}
            </button>
          </div>
        </div>

        {/* Hero Right Media */}
        <div className="flex-1 w-full max-w-md lg:max-w-none relative aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
          <img
            src="https://images.unsplash.com/photo-1535141192574-5d4897c13636?auto=format&fit=crop&w=1200&q=80"
            alt="Baked with Love Artisan Cakes"
            className="object-cover w-full h-full hover:scale-102 transition-transform duration-500"
          />
          <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md border border-amber-200 p-4 rounded-2xl flex items-center justify-between gap-3 shadow-md">
            <div>
              <span className="text-[10px] text-pink-700 font-bold uppercase block tracking-wider font-mono">
                Muffin AI Baker Assistant
              </span>
              <p className="text-xs font-semibold text-amber-950 leading-tight">
                {lang === "nl" ? "Hulp nodig bij ophaaltijden of smaken?" : "Questions on booking or flavors?"}
              </p>
            </div>
            <span className="px-3 py-1.5 bg-amber-100 text-amber-900 font-bold text-[11px] rounded-lg border border-amber-300">
              💬 Muffin
            </span>
          </div>
        </div>

      </div>

      {/* 2. THE TWO SIMPLE CHOICES HUB (Item 9: Custom Built vs Bento Shelf Cakes) */}
      <div className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold tracking-wider text-rose-700 font-mono uppercase">
            {t("two_options_title")}
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-amber-950">
            {t("two_options_subtitle")}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Option A: Custom Built Cakes */}
          <div
            onClick={onNavigateToBuilder}
            className="group cursor-pointer bg-white border-2 border-amber-200 hover:border-rose-400 p-6 sm:p-8 rounded-3xl transition-all shadow-sm hover:shadow-xl relative overflow-hidden flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center">
                <Cake size={26} />
              </div>
              <div>
                <span className="text-[10px] font-bold text-rose-700 uppercase tracking-widest font-mono block">
                  {lang === "nl" ? "Minimaal 14 dagen vooraf" : "2 Weeks Advance Order"}
                </span>
                <h3 className="text-xl sm:text-2xl font-serif font-bold text-amber-950 mt-1">
                  {t("option_custom_title")}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-amber-900/80 leading-relaxed">
                {t("option_custom_desc")}
              </p>
            </div>

            <div className="pt-6 mt-6 border-t border-amber-100 flex items-center justify-between text-rose-700 font-bold text-xs sm:text-sm group-hover:translate-x-1 transition-transform">
              <span>{t("option_custom_btn")}</span>
              <ArrowRight size={18} />
            </div>
          </div>

          {/* Option B: Bento Cakes (Off the Shelf) */}
          <div
            onClick={onNavigateToBrowse}
            className="group cursor-pointer bg-white border-2 border-amber-200 hover:border-amber-400 p-6 sm:p-8 rounded-3xl transition-all shadow-sm hover:shadow-xl relative overflow-hidden flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center">
                <Package size={26} />
              </div>
              <div>
                <span className="text-[10px] font-bold text-amber-700 uppercase tracking-widest font-mono block">
                  {lang === "nl" ? "Klaar binnen 24 uur" : "Ready with 24 Hours Notice"}
                </span>
                <h3 className="text-xl sm:text-2xl font-serif font-bold text-amber-950 mt-1">
                  {t("option_bento_title")}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-amber-900/80 leading-relaxed">
                {t("option_bento_desc")}
              </p>
            </div>

            <div className="pt-6 mt-6 border-t border-amber-100 flex items-center justify-between text-amber-800 font-bold text-xs sm:text-sm group-hover:translate-x-1 transition-transform">
              <span>{t("option_bento_btn")}</span>
              <ArrowRight size={18} />
            </div>
          </div>
        </div>
      </div>

      {/* 3. STATIC CAKE ORDER WORKFLOW (Item 6 & 11) */}
      <div className="bg-amber-50/60 border border-amber-200 rounded-[36px] p-6 sm:p-10 space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-1">
          <span className="text-xs font-bold tracking-wider text-amber-800 font-mono uppercase">
            {t("workflow_title")}
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-amber-950">
            {t("workflow_subtitle")}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-amber-200/80 space-y-2 shadow-2xs">
            <span className="w-8 h-8 rounded-full bg-rose-100 text-rose-700 font-bold text-xs flex items-center justify-center">1</span>
            <h4 className="font-bold text-sm text-amber-950">{t("workflow_step1_title")}</h4>
            <p className="text-xs text-amber-900/70 leading-relaxed">{t("workflow_step1_desc")}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-amber-200/80 space-y-2 shadow-2xs">
            <span className="w-8 h-8 rounded-full bg-rose-100 text-rose-700 font-bold text-xs flex items-center justify-center">2</span>
            <h4 className="font-bold text-sm text-amber-950">{t("workflow_step2_title")}</h4>
            <p className="text-xs text-amber-900/70 leading-relaxed">{t("workflow_step2_desc")}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-amber-200/80 space-y-2 shadow-2xs">
            <span className="w-8 h-8 rounded-full bg-rose-100 text-rose-700 font-bold text-xs flex items-center justify-center">3</span>
            <h4 className="font-bold text-sm text-amber-950">{t("workflow_step3_title")}</h4>
            <p className="text-xs text-amber-900/70 leading-relaxed">{t("workflow_step3_desc")}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-amber-200/80 space-y-2 shadow-2xs">
            <span className="w-8 h-8 rounded-full bg-rose-100 text-rose-700 font-bold text-xs flex items-center justify-center">4</span>
            <h4 className="font-bold text-sm text-amber-950">{t("workflow_step4_title")}</h4>
            <p className="text-xs text-amber-900/70 leading-relaxed">{t("workflow_step4_desc")}</p>
          </div>
        </div>
      </div>

      {/* 4. FEATURED PRODUCTS PREVIEWS */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3">
          <div>
            <span className="text-xs font-bold tracking-wider text-rose-700 font-mono uppercase">
              {lang === "nl" ? "Selectie van de Bakker" : "Chef's Signature Selection"}
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-amber-950 mt-1">
              {lang === "nl" ? "Uitgelichte Taarten" : "Featured Bakes"}
            </h2>
          </div>
          <button
            onClick={onNavigateToBrowse}
            className="text-sm font-bold text-rose-700 hover:text-rose-800 flex items-center gap-1 cursor-pointer transition-colors"
          >
            {lang === "nl" ? "Bekijk alle taarten" : "See full catalog"}
            <ArrowRight size={16} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {featuredCakes.map((product) => (
            <div
              key={product.id}
              className="group bg-white border border-amber-200/90 rounded-3xl overflow-hidden hover:shadow-md transition-all flex flex-col h-full relative"
            >
              {/* Product Image */}
              <div className="relative aspect-video overflow-hidden bg-amber-100/20">
                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                  className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                />
                
                {!product.available && (
                  <div className="absolute top-0 right-0 overflow-hidden w-28 h-28 pointer-events-none z-20">
                    <div className="absolute transform rotate-45 bg-rose-600 text-white font-black text-[9px] tracking-widest py-1.5 right-[-36px] top-[20px] w-[130px] text-center shadow-lg uppercase border-y border-rose-300">
                      {t("catalog_sold_out")}
                    </div>
                  </div>
                )}

                <span className="absolute top-3 left-3 bg-white/95 text-amber-950 border border-amber-100 font-semibold px-2.5 py-0.5 rounded-full text-[10px]">
                  {product.category}
                </span>
              </div>

              {/* Product Info */}
              <div className="p-5 flex-1 flex flex-col space-y-2">
                <h3 className="font-serif font-bold text-base text-amber-950 leading-tight">{getLocalizedProductName(product, lang)}</h3>
                <p className="text-xs text-amber-900/70 flex-1 line-clamp-2 leading-relaxed">{getLocalizedProductDesc(product, lang)}</p>
                <div className="pt-3 border-t border-amber-50 flex justify-between items-center">
                  <span className="text-lg font-serif font-bold text-rose-700">€{product.price.toFixed(2)}</span>
                  <button
                    onClick={onNavigateToBrowse}
                    className="text-xs font-semibold text-amber-950 hover:text-rose-700 cursor-pointer transition-colors"
                  >
                    {t("catalog_view_details")}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. DUTCH STORE PICKUP LOCATIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white border border-amber-200 rounded-[36px] p-6 sm:p-10 shadow-sm">
        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden aspect-[4/3] shadow-md border border-white">
          <img
            src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=800&q=80"
            alt="Namaste Cake Bakery Studio"
            className="object-cover w-full h-full"
          />
        </div>

        <div className="lg:col-span-7 space-y-4">
          <span className="text-xs font-bold text-rose-700 uppercase tracking-wider font-mono">
            {lang === "nl" ? "Onze Bakkerij in Nederland" : "Our Bakery Story"}
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-amber-950 leading-snug">
            {t("brand_tagline")}
          </h2>
          <p className="text-xs sm:text-sm text-amber-900/80 leading-relaxed">
            {lang === "nl"
              ? "Welkom bij Namaste Cake. Wij specialiseren ons in hoogwaardige handgemaakte taarten op maat en verse bento traktaties. Elke creatie wordt laag voor laag bereid met biologische ingrediënten en de warmste liefde."
              : "Welcome to Namaste Cake. We specialize in artisanal bespoke celebration cakes and convenient off-the-shelf bento cakes. Each creation is crafted layer-by-layer using premium ingredients and baked with love."}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-amber-100 text-xs sm:text-sm">
            <div className="space-y-1.5">
              <strong className="text-amber-950 flex items-center gap-1.5 font-serif font-bold">
                <MapPin size={16} className="text-rose-600" />
                {lang === "nl" ? "Winkel Ophaalfilialen" : "Storefront Pickup Locations"}
              </strong>
              <p className="text-amber-900/70 text-xs leading-relaxed">
                • Amsterdam Central Outlet<br />
                • Utrecht City Outlet<br />
                • Rotterdam Plaza Outlet
              </p>
            </div>
            <div className="space-y-1.5">
              <strong className="text-amber-950 flex items-center gap-1.5 font-serif font-bold">
                <Clock size={16} className="text-rose-600" />
                {lang === "nl" ? "Ophaaluren (Alle dagen)" : "Pickup Hours (All days)"}
              </strong>
              <p className="text-amber-900/70 text-xs leading-relaxed">
                <strong>{lang === "nl" ? "10:00 – 13:00 uur" : "10:00 AM – 1:00 PM"}</strong><br />
                {lang === "nl" ? "Maandag – Zondag (Alle dagen)" : "Monday – Sunday (All days)"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 6. TESTIMONIALS */}
      <div className="bg-amber-100/30 border border-amber-200/60 rounded-[36px] p-6 sm:p-10 text-center relative overflow-hidden">
        <span className="text-xs font-bold text-rose-700 uppercase tracking-wider font-mono">
          {lang === "nl" ? "Ervaringen van Klanten" : "Client Reviews"}
        </span>
        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-amber-950 mt-1 mb-6">
          {lang === "nl" ? "Liefdevolle Woorden van Klanten" : "Sweet Words From Our Clients"}
        </h2>

        <div className="max-w-2xl mx-auto space-y-4">
          <div className="flex justify-center gap-0.5 text-yellow-500">
            {Array.from({ length: testimonials[activeTestimonial].stars }).map((_, i) => (
              <Star key={i} size={16} className="fill-current" />
            ))}
          </div>

          <p className="text-sm sm:text-base text-amber-950 font-medium italic leading-relaxed px-4">
            "{testimonials[activeTestimonial].text}"
          </p>

          <div>
            <strong className="block text-sm text-amber-950">{testimonials[activeTestimonial].name}</strong>
            <span className="text-xs text-amber-900/60 font-medium">{testimonials[activeTestimonial].role}</span>
          </div>

          {/* Controls */}
          <div className="flex justify-center items-center gap-3 pt-3">
            <button
              onClick={prevTestimonial}
              className="p-2 bg-white hover:bg-amber-50 border border-amber-200 text-amber-950 rounded-full transition-colors cursor-pointer shadow-sm"
              title="Previous"
            >
              <ChevronLeft size={16} />
            </button>
            <div className="flex gap-1">
              {testimonials.map((_, idx) => (
                <div
                  key={idx}
                  className={`w-1.5 h-1.5 rounded-full transition-colors ${
                    activeTestimonial === idx ? "bg-rose-700" : "bg-amber-200"
                  }`}
                />
              ))}
            </div>
            <button
              onClick={nextTestimonial}
              className="p-2 bg-white hover:bg-amber-50 border border-amber-200 text-amber-950 rounded-full transition-colors cursor-pointer shadow-sm"
              title="Next"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
