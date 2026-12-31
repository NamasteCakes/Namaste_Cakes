import React, { useState } from "react";
import { ArrowRight, Sparkles, X } from "lucide-react";
import { Product } from "../types";
import { useLanguage } from "../context/LanguageContext";
import { getLocalizedProductName, getLocalizedProductDesc } from "../utils/productTranslation";
import { InquiryPage } from "./InquiryPage";
import { PickupOutlet } from "./StorePickupMap";

interface ShowcaseLandingProps {
  products: Product[];
  pickupOutlets: PickupOutlet[];
  onNavigateToBrowse: () => void;
  onNavigateToBuilder: () => void;
}

export const ShowcaseLanding: React.FC<ShowcaseLandingProps> = ({
  products,
  pickupOutlets,
  onNavigateToBrowse,
  onNavigateToBuilder,
}) => {
  const { lang } = useLanguage();
  const isNl = lang === "nl";
  const pickupCities = pickupOutlets.map((outlet) => outlet.city).join(", ");
  const pickupLocationText = pickupCities || (isNl ? "een beschikbare locatie" : "an available location");

  const [galleryFilter, setGalleryFilter] = useState<string>("All");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [lightboxProduct, setLightboxProduct] = useState<Product | null>(null);

  const galleryCategories = ["All", "Bento Cakes (Off the Shelf)", "Birthday", "Celebration", "Signature"];

  const filteredGallery = products
    .filter((p) => {
      if (galleryFilter === "All") return true;
      return p.category === galleryFilter;
    })
    .slice(0, 4); // Show 3 to 4 cakes in the gallery

  const faqs = isNl
    ? [
        {
          q: "Hoeveel dagen van tevoren moet ik bestellen?",
          a: "Kant-en-klare Bento-taarten zijn beschikbaar met minimaal 24 uur vooraf bestellen. Standaard maatwerk vereist minimaal 48 uur en grote feesttaarten 14 dagen.",
        },
        {
          q: "Bieden jullie eivrije, veganistische of suikervrije opties aan?",
          a: "Ja! We bakken heerlijke eivrije, suikervrije en veganistische taarten. Vermeld eventuele allergieën altijd bij uw bestelling.",
        },
        {
          q: "Hoe werkt het afhalen in de winkel?",
          a: `U kunt uw vers gebakken taart dagelijks ophalen bij onze vestiging(en) in ${pickupLocationText}.`,
        },
        {
          q: "Kan ik een eigen taartontwerp of voorbeeldfoto insturen?",
          a: "Zeker! Gebruik onze Taarten op Maat-studio of upload uw inspiratiefoto's via het aanvraagformulier hieronder.",
        },
      ]
    : [
        {
          q: "How far in advance should I place an order?",
          a: "Off-the-shelf Bento cakes require 24 hours advance notice. Standard custom designs require at least 48 hours, and larger celebration cakes require 14 days.",
        },
        {
          q: "Do you offer eggless, vegan, or sugar-free cakes?",
          a: "Yes! We craft delicious eggless, sugar-free, and plant-based cakes. Please note any allergies when placing your order.",
        },
        {
          q: "How does storefront pickup work?",
          a: `You can collect your freshly baked cake daily from our pickup location(s) in ${pickupLocationText}.`,
        },
        {
          q: "Can I share my own inspiration photo for a custom cake?",
          a: "Absolutely! You can design your cake in our Custom Build studio or upload up to 4 inspiration photos in the inquiry form below.",
        },
      ];

  const getCategoryLabel = (cat: string) => {
    if (!isNl) {
      if (cat.includes("Bento")) return "Bento Cakes";
      return cat;
    }
    if (cat === "All") return "Alle";
    if (cat.includes("Bento")) return "Bento Taarten";
    if (cat === "Birthday") return "Verjaardag";
    if (cat === "Celebration") return "Feest";
    return cat;
  };

  return (
    <div className="space-y-0">
      {/* HERO SECTION */}
      <section
        id="hero"
        className="relative overflow-hidden bg-[#fbf6f2] rounded-[28px] border border-[#eadadd] px-6 sm:px-12 py-14 sm:py-20 mb-12"
      >
        {/* Decorative rings matching .hero:before / :after */}
        <div className="hidden md:block absolute w-[430px] h-[430px] rounded-full border border-[#d99aaa]/30 -right-[170px] -top-[210px] pointer-events-none" />
        <div className="hidden md:block absolute w-[280px] h-[280px] rounded-full border border-[#d99aaa]/30 -left-[180px] -bottom-[180px] pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12 relative z-10">
          {/* Hero Copy */}
          <div className="lg:col-span-7">
            <div className="flex items-center gap-2.5 text-[#85465b] text-[11px] font-extrabold tracking-[0.19em] uppercase">
              <span className="w-7 h-px bg-[#d99aaa]" />
              {isNl ? "AMBACHTELIJK IN NEDERLAND" : "HOME BAKERY IN THE NETHERLANDS"}
            </div>

            <h1 className="font-serif text-[#57313f] font-medium tracking-[-0.055em] text-[clamp(2.9rem,6vw,5.1rem)] leading-[0.99] my-5">
              {isNl ? "Met zorg " : "Thoughtfully made "}
              <em className="font-normal text-[#85465b] italic">
                {isNl ? "gebakken taarten" : "cakes"}
              </em>
            </h1>

            <p className="max-w-[490px] text-[#786b6e] text-base sm:text-[1.08rem] leading-relaxed">
              {isNl
                ? "Namaste Cake is een thuisbakkerij in Nederland voor verjaardagstaarten, cupcakes en thema-taarten op maat."
                : "Namaste Cake is a home bakery in the Netherlands creating custom birthday cakes, cupcakes, bento boxes, and themed celebration cakes."}
            </p>

            <div className="flex flex-wrap gap-3 mt-7">
              <button
                onClick={onNavigateToBrowse}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#57313f] hover:bg-[#85465b] text-white font-bold text-sm transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                {isNl ? "Bekijk Taartenrek" : "Browse Cake Shelf"}
                <ArrowRight size={16} />
              </button>
              <button
                onClick={onNavigateToBuilder}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-transparent border border-[#cfaeb8] text-[#57313f] hover:bg-[#f5e4e6] font-bold text-sm transition-all cursor-pointer"
              >
                <Sparkles size={15} />
                {isNl ? "Taart op Maat Maken" : "Build Custom Cake"}
              </button>
            </div>

            <div className="flex items-center gap-2.5 mt-7 text-[#786b6e] text-xs font-medium">
              <span className="text-[#85465b] text-base">♥</span>
              {isNl
                ? "Vers gebakken op bestelling • Eivrije & suikervrije opties"
                : "Freshly baked to order • Eggless & sugar-free options available"}
            </div>
          </div>

          {/* Hero Visual */}
          <div className="lg:col-span-5 relative max-w-[420px] mx-auto w-full">
            <img
              src="/logo.png"
              alt="Namaste Cake Signature Creation"
              className="block w-full aspect-square object-contain rounded-full bg-white border-[10px] border-white shadow-[0_18px_55px_rgba(79,43,56,0.09)]"
            />
            <div className="absolute bottom-5 -left-2 sm:-left-6 bg-white px-4 py-3 rounded-[14px] shadow-[0_18px_55px_rgba(79,43,56,0.12)] text-[#57313f] font-serif italic text-sm sm:text-base border border-[#eadadd]">
              {isNl ? "Met liefde gebakken" : "Baked with love"}
            </div>
            <div className="absolute top-2 -right-2 sm:-right-4 bg-[#dfe8df] text-[#4d6251] w-[86px] h-[86px] rounded-full grid place-items-center text-center text-[11px] font-extrabold leading-tight rotate-9 shadow-sm">
              {isNl ? "100%\nVers" : "100%\nFresh"}
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section id="services" className="py-12">
        <div className="max-w-[650px] mx-auto mb-10 text-center">
          <div className="flex items-center justify-center gap-2.5 text-[#85465b] text-[11px] font-extrabold tracking-[0.19em] uppercase">
            <span className="w-7 h-px bg-[#d99aaa]" />
            {isNl ? "WAT WE BAKKEN" : "WHAT WE BAKE"}
            <span className="w-7 h-px bg-[#d99aaa]" />
          </div>
          <h2 className="font-serif font-medium text-[clamp(2rem,4vw,3.1rem)] leading-[1.08] tracking-[-0.045em] text-[#57313f] my-3">
            {isNl ? "Gemaakt voor elk bijzonder moment" : "Crafted for every celebration"}
          </h2>
          <p className="text-sm text-[#786b6e]">
            {isNl
              ? "Van schattige bento-taarten tot meerlaagse feesttaarten."
              : "From charming bento boxes to multi-tiered celebration centerpieces."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-7 border border-[#eadadd] rounded-[18px] bg-white hover:-translate-y-1 hover:shadow-[0_18px_55px_rgba(79,43,56,0.09)] transition-all">
            <div className="w-12 h-12 rounded-[15px] grid place-items-center bg-[#f5e4e6] text-2xl">🎂</div>
            <h3 className="font-serif font-medium text-[1.35rem] text-[#57313f] mt-4 mb-2">
              {isNl ? "Taarten op Maat" : "Custom Celebration Cakes"}
            </h3>
            <p className="text-[#786b6e] text-sm">
              {isNl
                ? "Kies uw vorm, smaak, vulling en decoratie in onze interactieve 5-stappen studio."
                : "Personalize shape, sponge, filling, frosting, and decorations in our 5-step studio."}
            </p>
          </div>

          <div className="p-7 border border-[#eadadd] rounded-[18px] bg-white hover:-translate-y-1 hover:shadow-[0_18px_55px_rgba(79,43,56,0.09)] transition-all">
            <div className="w-12 h-12 rounded-[15px] grid place-items-center bg-[#f5e4e6] text-2xl">🧁</div>
            <h3 className="font-serif font-medium text-[1.35rem] text-[#57313f] mt-4 mb-2">
              {isNl ? "Bento & Kant-en-Klaar" : "Off-the-Shelf Bento Cakes"}
            </h3>
            <p className="text-[#786b6e] text-sm">
              {isNl
                ? "Direct te bestellen met slechts 24 uur van tevoren voor kleine feestjes en cadeaus."
                : "Ready with just 24 hours notice—ideal for intimate birthdays, gifts, and milestones."}
            </p>
          </div>

          <div className="p-7 border border-[#eadadd] rounded-[18px] bg-white hover:-translate-y-1 hover:shadow-[0_18px_55px_rgba(79,43,56,0.09)] transition-all">
            <div className="w-12 h-12 rounded-[15px] grid place-items-center bg-[#f5e4e6] text-2xl">🌱</div>
            <h3 className="font-serif font-medium text-[1.35rem] text-[#57313f] mt-4 mb-2">
              {isNl ? "Eivrij & Dieetvriendelijk" : "Eggless & Allergy-Friendly"}
            </h3>
            <p className="text-[#786b6e] text-sm">
              {isNl
                ? "Geniet van eivrije, suikervrije en veganistische recepten zonder concessies aan smaak."
                : "Delicious eggless, sugar-free, and vegan recipes baked with care for every guest."}
            </p>
          </div>
        </div>
      </section>

      {/* CAKE GALLERY SECTION (Shows 3-4 cakes + links to full Cake Shelf & Custom Build) */}
      <section
        id="gallery"
        className="bg-[#fbf6f2] border border-[#eadadd] rounded-[28px] px-6 sm:px-10 py-14 my-8"
      >
        <div className="max-w-[650px] mx-auto mb-8 text-center">
          <div className="flex items-center justify-center gap-2.5 text-[#85465b] text-[11px] font-extrabold tracking-[0.19em] uppercase">
            <span className="w-7 h-px bg-[#d99aaa]" />
            {isNl ? "TAARTEN GALERIJ" : "CAKE GALLERY"}
            <span className="w-7 h-px bg-[#d99aaa]" />
          </div>
          <h2 className="font-serif font-medium text-[clamp(2rem,4vw,3.1rem)] leading-[1.08] tracking-[-0.045em] text-[#57313f] my-3">
            {isNl ? "Uitgelichte creaties" : "Featured from our kitchen"}
          </h2>
          <p className="text-sm text-[#786b6e]">
            {isNl
              ? "Bekijk een selectie uit onze collectie, of ga naar het volledige taartenrek."
              : "Preview a few favorites below, or browse the full cake shelf to search all cakes."}
          </p>
        </div>

        {/* Gallery Filter Pills */}
        <div className="flex justify-center gap-2 flex-wrap mb-8">
          {galleryCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setGalleryFilter(cat)}
              className={`px-4 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                galleryFilter === cat
                  ? "bg-[#57313f] border-[#57313f] text-white"
                  : "bg-white border-[#eadadd] text-[#786b6e] hover:bg-[#57313f] hover:text-white hover:border-[#57313f]"
              }`}
            >
              {getCategoryLabel(cat)}
            </button>
          ))}
        </div>

        {/* 3 to 4 Gallery Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredGallery.map((product) => (
            <button
              key={product.id}
              type="button"
              onClick={() => setLightboxProduct(product)}
              className="group border border-[#eadadd] rounded-[17px] overflow-hidden bg-white text-left p-0 cursor-pointer shadow-[0_9px_28px_rgba(79,43,56,0.05)] hover:-translate-y-1 hover:shadow-[0_18px_55px_rgba(79,43,56,0.09)] transition-all"
            >
              <span className="block relative overflow-hidden bg-[#f4eeee]">
                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                  className="block w-full h-[260px] object-cover group-hover:scale-105 transition-transform duration-450"
                />
                <span className="absolute right-3 bottom-3 bg-[#fffdfb]/95 text-[#57313f] rounded-full px-3 py-1.5 text-[11px] font-extrabold opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all">
                  {isNl ? "Bekijken" : "Quick View"}
                </span>
              </span>
              <span className="block p-4">
                <strong className="block text-[#57313f] font-serif font-medium text-[1.05rem] truncate">
                  {getLocalizedProductName(product, lang)}
                </strong>
                <small className="block text-[#786b6e] text-xs leading-snug mt-1 line-clamp-2">
                  {getLocalizedProductDesc(product, lang)}
                </small>
                <span className="inline-block mt-2.5 text-xs font-bold text-[#85465b]">
                  €{product.price.toFixed(2)}
                </span>
              </span>
            </button>
          ))}
        </div>

        {/* Browse Full Cake Shelf & Custom Build CTAs */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={onNavigateToBrowse}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#57313f] hover:bg-[#85465b] text-white font-bold text-sm transition-all hover:-translate-y-0.5 cursor-pointer"
          >
            {isNl ? "Bekijk Volledig Taartenrek" : "Browse Full Cake Shelf"}
            <ArrowRight size={16} />
          </button>
          <button
            onClick={onNavigateToBuilder}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white border border-[#cfaeb8] text-[#57313f] hover:bg-[#f5e4e6] font-bold text-sm transition-all cursor-pointer"
          >
            <Sparkles size={15} />
            {isNl ? "Bouw Uw Eigen Taart" : "Build Your Custom Cake"}
          </button>
        </div>
      </section>

      {/* PROCESS SECTION */}
      <section id="process" className="py-12">
        <div className="max-w-[650px] mx-auto mb-10 text-center">
          <div className="flex items-center justify-center gap-2.5 text-[#85465b] text-[11px] font-extrabold tracking-[0.19em] uppercase">
            <span className="w-7 h-px bg-[#d99aaa]" />
            {isNl ? "HOE HET WERKT" : "HOW IT WORKS"}
            <span className="w-7 h-px bg-[#d99aaa]" />
          </div>
          <h2 className="font-serif font-medium text-[clamp(2rem,4vw,3.1rem)] leading-[1.08] tracking-[-0.045em] text-[#57313f] my-3">
            {isNl ? "Eenvoudig bestellen in 3 stappen" : "Simple ordering in 3 steps"}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              num: "01",
              title: isNl ? "Kies of Ontwerp" : "Choose or Custom Build",
              desc: isNl
                ? "Zoek in ons volledige taartenrek of stel uw eigen droomtaart samen."
                : "Search our full cake shelf or design your own custom cake step-by-step.",
            },
            {
              num: "02",
              title: isNl ? "Kies Ophaaldatum" : "Select Pickup Date",
              desc: isNl
                ? `Kies uw gewenste ophaaldatum bij een van onze vestigingen in ${pickupLocationText}.`
                : `Pick your preferred pickup date at one of our locations in ${pickupLocationText}.`,
            },
            {
              num: "03",
              title: isNl ? "Vers Afhalen" : "Collect Freshly Baked",
              desc: isNl
                ? "Haal uw vers gebakken taart op tussen 10:00 en 13:00 uur."
                : "Pick up your handcrafted cake fresh from our boutique between 10:00 AM and 1:00 PM.",
            },
          ].map((step) => (
            <div key={step.num} className="p-7 rounded-[17px] bg-[#fbf6f2] border border-[#eadadd]">
              <div className="w-9 h-9 rounded-full grid place-items-center bg-[#57313f] text-white text-xs font-extrabold">
                {step.num}
              </div>
              <h3 className="font-serif font-medium text-[1.25rem] text-[#57313f] mt-4 mb-2">
                {step.title}
              </h3>
              <p className="text-[#786b6e] text-sm">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section id="about" className="bg-[#f4f0e9] border border-[#eadadd] rounded-[28px] px-6 sm:px-12 py-14 my-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 max-w-[360px] mx-auto">
            <img
              src="/logo.png"
              alt="Namaste Cake Kitchen"
              className="w-full aspect-square object-contain rounded-full bg-white p-8 border border-[#eadadd] shadow-[0_18px_55px_rgba(79,43,56,0.09)]"
            />
          </div>
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-2.5 text-[#85465b] text-[11px] font-extrabold tracking-[0.19em] uppercase">
              <span className="w-7 h-px bg-[#d99aaa]" />
              {isNl ? "OVER ONS" : "OUR STORY"}
            </div>
            <h2 className="font-serif font-medium text-[clamp(2rem,3.8vw,3.1rem)] leading-[1.08] tracking-[-0.04em] text-[#57313f]">
              {isNl ? "Met aandacht gemaakt voor uw mooiste momenten" : "Baked with care for life’s sweetest moments"}
            </h2>
            <p className="text-[#786b6e] text-sm sm:text-base leading-relaxed">
              {isNl
                ? "Bij Namaste Cake combineren we ambachtelijke bakkunst met hoogwaardige ingrediënten. Of het nu gaat om een verjaardag, jubileum of feestdag, elke taart wordt vers en met liefde bereid."
                : "At Namaste Cake, we blend artisanal baking with thoughtful design. Whether you are celebrating a birthday, milestone, or festive gathering, every cake is baked fresh to order with care."}
            </p>
            <p className="font-serif italic text-lg text-[#85465b] pt-2">
              — Namaste Cake
            </p>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="py-12">
        <div className="max-w-[650px] mx-auto mb-10 text-center">
          <div className="flex items-center justify-center gap-2.5 text-[#85465b] text-[11px] font-extrabold tracking-[0.19em] uppercase">
            <span className="w-7 h-px bg-[#d99aaa]" />
            FAQ
            <span className="w-7 h-px bg-[#d99aaa]" />
          </div>
          <h2 className="font-serif font-medium text-[clamp(2rem,4vw,3.1rem)] leading-[1.08] tracking-[-0.045em] text-[#57313f] my-3">
            {isNl ? "Veelgestelde vragen" : "Frequently asked questions"}
          </h2>
        </div>

        <div className="max-w-[780px] mx-auto grid gap-2.5">
          {faqs.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="border border-[#eadadd] rounded-[13px] bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 bg-white text-left text-[#57313f] font-bold text-sm cursor-pointer"
                >
                  <span>{item.q}</span>
                  <span
                    className={`text-xl leading-none transition-transform duration-200 ${
                      isOpen ? "rotate-45" : ""
                    }`}
                  >
                    +
                  </span>
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-[#786b6e] text-sm leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* CONTACT / INQUIRY SECTION */}
      <div id="contact" className="pt-4 scroll-mt-32">
        <InquiryPage outlets={pickupOutlets} />
      </div>

      {/* GALLERY LIGHTBOX MODAL */}
      {lightboxProduct && (
        <div
          onClick={() => setLightboxProduct(null)}
          className="fixed inset-0 z-50 bg-[#1f1318]/88 flex items-center justify-center p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-[min(760px,94vw)] bg-white rounded-[20px] p-5 text-center shadow-2xl"
          >
            <button
              onClick={() => setLightboxProduct(null)}
              className="absolute -right-3 -top-3 bg-white text-[#57313f] border border-[#eadadd] rounded-full w-10 h-10 flex items-center justify-center shadow-md cursor-pointer"
              aria-label="Close"
            >
              <X size={18} />
            </button>
            <img
              src={lightboxProduct.image}
              alt={lightboxProduct.name}
              className="max-h-[60vh] w-full object-cover rounded-[12px]"
            />
            <div className="mt-4 space-y-2">
              <h3 className="font-serif text-2xl font-medium text-[#57313f]">
                {getLocalizedProductName(lightboxProduct, lang)}
              </h3>
              <p className="text-sm text-[#786b6e] max-w-lg mx-auto">
                {getLocalizedProductDesc(lightboxProduct, lang)}
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <button
                  onClick={() => {
                    setLightboxProduct(null);
                    onNavigateToBrowse();
                  }}
                  className="px-6 py-2.5 bg-[#57313f] hover:bg-[#85465b] text-white rounded-full text-xs font-bold cursor-pointer transition"
                >
                  {isNl ? "Bestel in Taartenrek" : "Order in Cake Shelf"}
                </button>
                <button
                  onClick={() => {
                    setLightboxProduct(null);
                    onNavigateToBuilder();
                  }}
                  className="px-6 py-2.5 border border-[#cfaeb8] text-[#57313f] hover:bg-[#f5e4e6] rounded-full text-xs font-bold cursor-pointer transition"
                >
                  {isNl ? "Bouw Taart op Maat" : "Build Custom Cake"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
