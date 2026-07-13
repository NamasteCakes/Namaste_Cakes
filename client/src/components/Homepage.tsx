import React, { useState } from "react";
import { Star, ArrowRight, Heart, Sparkles, MapPin, Phone, Clock, ChevronLeft, ChevronRight } from "lucide-react";
import { Product, HomepageContent } from "../types";

interface HomepageProps {
  homepageContent: HomepageContent;
  products: Product[];
  onNavigateToBuilder: () => void;
  onNavigateToBrowse: () => void;
}

export default function Homepage({ homepageContent, products, onNavigateToBuilder, onNavigateToBrowse }: HomepageProps) {
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Filter 3 best rated products as featured
  const featuredCakes = [...products]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 3);

  const testimonials = [
    {
      name: "Victoria & Robert S.",
      role: "Wedding Couple",
      text: "Our 3-tier lavender & lemon custom wedding cake was the absolute star of the reception! Not only was the hand-piped frosting breathtaking, but guests couldn't stop raving about how moist the vanilla bean sponge was. Truly a masterpiece!",
      stars: 5,
    },
    {
      name: "Marcus Green",
      role: "Birthday Dad",
      text: "The gluten-free custom chocolate strawberry cake we ordered for our daughter's birthday was fantastic. Finding eggless and allergen-safe options that taste this rich and decadent is usually impossible. Highly recommend Sweet Delight!",
      stars: 5,
    },
    {
      name: "Helena Rostova",
      role: "Gourmet Event Planner",
      text: "As an event coordinator, I require perfection. Sweet Delight delivers pristine, beautifully packaged cupcakes and custom celebration cakes every single time. Their live delivery tracking and cool vans ensure absolute safety.",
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
      <div className="relative rounded-[40px] overflow-hidden bg-gradient-to-r from-amber-50 to-pink-100/60 border border-amber-100 p-8 sm:p-12 lg:p-16 flex flex-col lg:flex-row items-center gap-10">
        
        {/* Floating elements */}
        <div className="absolute top-8 left-8 text-pink-600/40 animate-pulse">
          <Sparkles size={24} />
        </div>

        {/* Hero Left Content */}
        <div className="flex-1 space-y-6 text-center lg:text-left z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-pink-100 text-pink-700 rounded-full text-xs font-mono tracking-wider font-bold">
            <Heart size={12} className="fill-current" />
            {homepageContent.heroTagline}
          </div>
          
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-black text-amber-950 leading-tight">
            {homepageContent.heroTitle}
          </h1>
          
          <p className="text-sm sm:text-base text-amber-900/80 leading-relaxed max-w-xl">
            {homepageContent.heroSubtitle}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
            <button
              onClick={onNavigateToBuilder}
              className="px-6 py-3.5 bg-pink-600 hover:bg-pink-700 text-white font-bold text-sm rounded-xl transition-all shadow-md shadow-pink-100 hover:scale-[1.01] flex items-center justify-center gap-2 cursor-pointer"
            >
              Interactive Custom Builder
              <ArrowRight size={16} />
            </button>
            <button
              onClick={onNavigateToBrowse}
              className="px-6 py-3.5 bg-white hover:bg-amber-50 text-amber-950 border border-amber-200 font-bold text-sm rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              Browse Signature Cakes
            </button>
          </div>
        </div>

        {/* Hero Right Media */}
        <div className="flex-1 w-full max-w-md lg:max-w-none relative aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border border-white">
          <img
            src={homepageContent.heroImage}
            alt="Delicious Cake Showcase"
            className="object-cover w-full h-full hover:scale-102 transition-transform duration-500"
          />
          <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-md border border-amber-100 p-4 rounded-2xl flex items-center justify-between gap-3 shadow-md">
            <div>
              <span className="text-[10px] text-pink-600 font-bold uppercase block tracking-wider">Sugarplum AI Advisor</span>
              <p className="text-xs font-semibold text-amber-950 leading-tight">Need help choosing flavor layers?</p>
            </div>
            <button
              onClick={onNavigateToBuilder}
              className="px-3.5 py-1.5 bg-pink-600 hover:bg-pink-700 text-white font-bold text-[10px] rounded-lg transition-colors cursor-pointer"
            >
              Ask AI
            </button>
          </div>
        </div>

      </div>

      {/* 2. THREE CORE VALUE PROPOSITIONS BENTO */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
        
        <div className="bg-white border border-amber-100 p-6 rounded-3xl space-y-3">
          <div className="w-10 h-10 bg-amber-50 text-amber-950 rounded-xl flex items-center justify-center text-xl font-bold">🌾</div>
          <h3 className="font-serif font-bold text-base sm:text-lg text-amber-950">100% Organic Flours</h3>
          <p className="text-xs sm:text-sm text-amber-900/70 leading-relaxed">
            We use zero synthetic preservatives. Our flour is sourced from stone-ground, organic California farms, and our dairy is strictly pasture-raised.
          </p>
        </div>

        <div className="bg-white border border-amber-100 p-6 rounded-3xl space-y-3">
          <div className="w-10 h-10 bg-amber-50 text-amber-950 rounded-xl flex items-center justify-center text-xl font-bold">🍓</div>
          <h3 className="font-serif font-bold text-base sm:text-lg text-amber-950">Ethical Sourced Fruits</h3>
          <p className="text-xs sm:text-sm text-amber-900/70 leading-relaxed">
            Every strawberry, raspberry, and citrus zest in our premium fruit compote filling is hand-plucked from pesticide-free sustainable orchards.
          </p>
        </div>

        <div className="bg-white border border-amber-100 p-6 rounded-3xl space-y-3">
          <div className="w-10 h-10 bg-amber-50 text-amber-950 rounded-xl flex items-center justify-center text-xl font-bold">🚚</div>
          <h3 className="font-serif font-bold text-base sm:text-lg text-amber-950">Chilled Van Deliveries</h3>
          <p className="text-xs sm:text-sm text-amber-900/70 leading-relaxed">
            Never worry about melting frosting. Our fleets of custom-designed, temperature-regulated cooling vans ensure your masterpiece arrives pristine.
          </p>
        </div>

      </div>

      {/* 3. FEATURED PRODUCTS PREVIEWS */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3">
          <div>
            <span className="text-xs font-bold tracking-wider text-pink-600 font-mono uppercase">Chef's Signature Selection</span>
            <h2 className="text-3xl font-serif font-bold text-amber-950 mt-1">Our Featured Cakes</h2>
          </div>
          <button
            onClick={onNavigateToBrowse}
            className="text-sm font-bold text-pink-600 hover:text-pink-700 flex items-center gap-1 cursor-pointer transition-colors"
          >
            See full catalog
            <ArrowRight size={16} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {featuredCakes.map((product) => (
            <div
              key={product.id}
              className="group bg-white border border-amber-100 rounded-3xl overflow-hidden hover:shadow-md transition-all flex flex-col h-full"
            >
              <div className="relative aspect-video overflow-hidden">
                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                  className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-3 left-3 bg-white/90 text-amber-950 border border-amber-100 font-semibold px-2.5 py-0.5 rounded-full text-[10px]">
                  {product.category}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col space-y-2">
                <h3 className="font-serif font-bold text-base text-amber-950 leading-tight">{product.name}</h3>
                <p className="text-xs text-amber-900/70 flex-1 line-clamp-2 leading-relaxed">{product.description}</p>
                <div className="pt-3 border-t border-amber-50 flex justify-between items-center">
                  <span className="text-lg font-serif font-bold text-pink-600">${product.price.toFixed(2)}</span>
                  <button
                    onClick={onNavigateToBrowse}
                    className="text-xs font-semibold text-amber-950 hover:text-pink-600 cursor-pointer transition-colors"
                  >
                    View Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. ABOUT STORY BLOCK */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-white border border-amber-100 rounded-[40px] p-8 sm:p-12 shadow-sm">
        
        {/* Story Left Image */}
        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden aspect-[4/3] shadow-md border border-white">
          <img
            src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=800&q=80"
            alt="Gourmet Baker decorating custom design"
            className="object-cover w-full h-full"
          />
        </div>

        {/* Story Right content */}
        <div className="lg:col-span-7 space-y-4">
          <span className="text-xs font-bold text-pink-600 uppercase tracking-wider font-mono">Our Narrative</span>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-amber-950 leading-snug">Artisanal Passion Baked In</h2>
          <p className="text-xs sm:text-sm text-amber-900/80 leading-relaxed">
            {homepageContent.aboutText}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-amber-50 text-xs sm:text-sm">
            <div className="space-y-2">
              <strong className="text-amber-950 flex items-center gap-1.5 font-serif font-bold">
                <MapPin size={16} className="text-pink-500" /> Visit Our Storefront
              </strong>
              <p className="text-amber-900/70 leading-relaxed">
                123 Sweet Tooth Lane,<br />
                Frosting Hills, CA 90210
              </p>
            </div>
            <div className="space-y-2">
              <strong className="text-amber-950 flex items-center gap-1.5 font-serif font-bold">
                <Phone size={16} className="text-pink-500" /> Get In Touch
              </strong>
              <p className="text-amber-900/70 leading-relaxed">
                Call: +1 (555) 345-CAKE<br />
                Email: orders@sweetdelight.com
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* 5. TESTIMONIALS CAROUSEL */}
      <div className="bg-amber-100/20 border border-amber-200/50 rounded-[40px] p-8 sm:p-12 text-center relative overflow-hidden">
        
        {/* Quote watermark background */}
        <span className="absolute text-[120px] font-serif text-pink-500/5 top-0 left-10 pointer-events-none select-none">“</span>

        <span className="text-xs font-bold text-pink-600 uppercase tracking-wider font-mono">Customer Love Stories</span>
        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-amber-950 mt-1 mb-6">Sweet Words From Our Clients</h2>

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
            <span className="text-xs text-amber-900/50 font-medium">{testimonials[activeTestimonial].role}</span>
          </div>

          {/* Carousel Slider Controls */}
          <div className="flex justify-center items-center gap-3 pt-4">
            <button
              onClick={prevTestimonial}
              className="p-2 bg-white hover:bg-amber-50 border border-amber-200 text-amber-950 rounded-full transition-colors cursor-pointer shadow-sm"
              title="Previous testimonial"
            >
              <ChevronLeft size={16} />
            </button>
            <div className="flex gap-1">
              {testimonials.map((_, idx) => (
                <div
                  key={idx}
                  className={`w-1.5 h-1.5 rounded-full transition-colors ${
                    activeTestimonial === idx ? "bg-pink-600" : "bg-amber-200"
                  }`}
                />
              ))}
            </div>
            <button
              onClick={nextTestimonial}
              className="p-2 bg-white hover:bg-amber-50 border border-amber-200 text-amber-950 rounded-full transition-colors cursor-pointer shadow-sm"
              title="Next testimonial"
            >
              <ChevronRight size={16} />
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
