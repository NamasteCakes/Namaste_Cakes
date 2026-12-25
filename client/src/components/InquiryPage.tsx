import React, { useState } from "react";
import { Mail, Phone, MapPin, Clock, Send, Upload, X, CheckCircle2, AlertCircle } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export const InquiryPage: React.FC = () => {
  const { lang } = useLanguage();
  const isNl = lang === "nl";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [photos, setPhotos] = useState<{ name: string; dataUrl: string }[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const remainingSlots = 4 - photos.length;
    const selectedFiles = Array.from(files).slice(0, remainingSlots);

    selectedFiles.forEach((file) => {
      if (!file.type.startsWith("image/")) {
        setError(isNl ? "Alleen afbeeldingsbestanden zijn toegestaan." : "Only image files are allowed.");
        return;
      }
      if (file.size > 3 * 1024 * 1024) {
        setError(isNl ? "Elke foto moet kleiner zijn dan 3MB." : "Each photo must be under 3MB.");
        return;
      }

      const reader = new FileReader();
      reader.onload = async () => {
        if (typeof reader.result !== "string") return;
        try {
          const res = await fetch("/api/upload", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ image: reader.result, folder: "inquiries" }),
          });
          const data = await res.json();
          const finalUrl = res.ok && data.url ? data.url : (reader.result as string);
          setPhotos((prev) => [...prev, { name: file.name, dataUrl: finalUrl }]);
        } catch {
          setPhotos((prev) => [...prev, { name: file.name, dataUrl: reader.result as string }]);
        }
      };
      reader.readAsDataURL(file);
    });

    e.target.value = "";
  };

  const removePhoto = async (idx: number) => {
    const target = photos[idx];
    setPhotos((prev) => prev.filter((_, i) => i !== idx));
    if (target?.dataUrl?.includes("res.cloudinary.com")) {
      await fetch("/api/upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: target.dataUrl }),
      }).catch(() => {});
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !email.trim() || !phone.trim() || !message.trim()) {
      setError(isNl ? "Vul alle verplichte velden in." : "Please fill in all required fields.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          message: message.trim(),
          photos: photos.map((p) => p.dataUrl),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send inquiry");

      setSubmittedId(data.inquiryId || "INQ");
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
      setPhotos([]);
    } catch (err: any) {
      setError(err.message || (isNl ? "Verzenden mislukt. Probeer het opnieuw." : "Failed to send inquiry. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-[24px] bg-gradient-to-br from-[#f8e9eb] to-[#fff8f4] border border-[#eadadd] p-6 sm:p-10 my-2">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Shop Contact Details (matching .contact-copy) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="flex items-center gap-2.5 text-[#85465b] text-[11px] font-extrabold tracking-[0.19em] uppercase">
            <span className="w-7 h-px bg-[#d99aaa]" />
            {isNl ? "Contact & Aanvraag" : "Contact & Inquiry"}
          </div>

          <h1 className="font-serif text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.05] tracking-[-0.045em] font-medium text-[#57313f]">
            {isNl ? "Neem Contact Op met " : "Thoughtfully made "}
            <em className="italic font-normal text-[#85465b]">
              {isNl ? "Namaste Cake" : "for your celebration"}
            </em>
          </h1>

          <p className="text-sm text-[#786b6e] leading-relaxed">
            {isNl
              ? "Heeft u een vraag of een speciaal taartidee? Stuur ons een bericht met uw gegevens en inspiratiefoto's."
              : "Have a question or a custom cake idea? Send us an email directly from our website with your contact details and inspiration photos."}
          </p>

          <div className="space-y-3 pt-2">
            <a
              href="mailto:orders@namastecake.nl"
              className="flex items-center gap-3.5 p-3.5 rounded-[14px] bg-white/80 hover:bg-white border border-[#eadadd] transition"
            >
              <div className="w-10 h-10 rounded-full bg-[#f5e4e6] text-[#57313f] flex items-center justify-center shrink-0">
                <Mail size={17} />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-[0.12em] text-[#85465b] font-extrabold block">
                  {isNl ? "E-mailadres" : "Email Us"}
                </span>
                <span className="font-bold text-sm text-[#57313f]">orders@namastecake.nl</span>
              </div>
            </a>

            <a
              href="tel:+31201234567"
              className="flex items-center gap-3.5 p-3.5 rounded-[14px] bg-white/80 hover:bg-white border border-[#eadadd] transition"
            >
              <div className="w-10 h-10 rounded-full bg-[#f5e4e6] text-[#57313f] flex items-center justify-center shrink-0">
                <Phone size={17} />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-[0.12em] text-[#85465b] font-extrabold block">
                  {isNl ? "Telefoon & WhatsApp" : "Phone & WhatsApp"}
                </span>
                <span className="font-bold text-sm text-[#57313f]">+31 20 123 4567</span>
              </div>
            </a>

            <div className="flex items-start gap-3.5 p-3.5 rounded-[14px] bg-white/80 border border-[#eadadd]">
              <div className="w-10 h-10 rounded-full bg-[#f5e4e6] text-[#57313f] flex items-center justify-center shrink-0">
                <Clock size={17} />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-[0.12em] text-[#85465b] font-extrabold block">
                  {isNl ? "Openingstijden" : "Pickup & Shop Hours"}
                </span>
                <span className="font-semibold text-xs text-[#30272b] block mt-0.5">
                  {isNl ? "Maandag – Zondag: 10:00 – 13:00" : "Monday – Sunday: 10:00 AM – 01:00 PM"}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-3.5 rounded-[14px] bg-white/80 border border-[#eadadd]">
              <div className="w-10 h-10 rounded-full bg-[#f5e4e6] text-[#57313f] flex items-center justify-center shrink-0">
                <MapPin size={17} />
              </div>
              <div className="text-xs text-[#30272b] space-y-0.5">
                <span className="text-[10px] uppercase tracking-[0.12em] text-[#85465b] font-extrabold block mb-1">
                  {isNl ? "Ophaallocaties" : "Storefront Locations"}
                </span>
                <p>• Amsterdam Central (Nieuwezijds 45)</p>
                <p>• Utrecht City (Oudegracht 112)</p>
                <p>• Rotterdam Plaza (Lijnbaan 78)</p>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-[14px] bg-white/75 border border-[#eadadd] text-xs text-[#786b6e]">
            {isNl
              ? "Wij reageren doorgaans binnen 24 uur op alle aanvragen."
              : "Our bakery team typically responds to all inquiries within 24 hours."}
          </div>
        </div>

        {/* Right: Website-to-Shop Email Inquiry Form (.enquiry-form) */}
        <div className="lg:col-span-7 bg-white border border-[#eadadd] rounded-[20px] p-6 sm:p-8 shadow-[0_18px_55px_rgba(79,43,56,0.09)]">
          {submittedId ? (
            <div className="text-center py-12 space-y-4">
              <div className="w-16 h-16 bg-[#dfe8df] text-[#4d6251] rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 size={32} />
              </div>
              <h3 className="font-serif text-2xl font-medium text-[#57313f]">
                {isNl ? "Aanvraag Verzonden!" : "Inquiry Sent to Our Shop!"}
              </h3>
              <p className="text-sm text-[#786b6e] max-w-md mx-auto">
                {isNl
                  ? `Bedankt! Uw aanvraag (${submittedId}) is per e-mail naar onze bakkerij gestuurd. Wij nemen spoedig contact met u op.`
                  : `Thank you! Your inquiry (${submittedId}) has been sent to our bakery team at orders@namastecake.nl. We will contact you shortly.`}
              </p>
              <button
                type="button"
                onClick={() => setSubmittedId(null)}
                className="px-6 py-3 bg-[#57313f] hover:bg-[#85465b] text-white rounded-full text-xs font-bold transition cursor-pointer"
              >
                {isNl ? "Nog een aanvraag sturen" : "Send Another Inquiry"}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="mb-2">
                <h2 className="font-serif text-2xl font-medium text-[#57313f] tracking-[-0.03em]">
                  {isNl ? "Stuur Ons een Bericht" : "Send an Inquiry"}
                </h2>
                <p className="text-xs text-[#786b6e] mt-0.5">
                  {isNl
                    ? "Uw bericht wordt rechtstreeks naar onze winkel gemaild."
                    : "Your inquiry goes directly to our shop email."}
                </p>
              </div>

              {error && (
                <div className="p-3 bg-[#f5e4e6] border border-[#d99aaa] rounded-xl text-xs text-[#57313f] font-semibold flex items-center gap-2">
                  <AlertCircle size={16} className="shrink-0 text-[#85465b]" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-extrabold text-[#57313f] block mb-1.5">
                    {isNl ? "Naam Klant *" : "Client Name *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isNl ? "Uw volledige naam" : "Your full name"}
                    className="w-full text-sm px-3.5 py-3 border border-[#e6d7da] rounded-[10px] bg-[#fffdfc] text-[#30272b] focus:outline-none focus:border-[#d99aaa] focus:ring-3 focus:ring-[#f5e4e6]"
                  />
                </div>

                <div>
                  <label className="text-xs font-extrabold text-[#57313f] block mb-1.5">
                    {isNl ? "Telefoonnummer *" : "Phone Number *"}
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+31 6 12345678"
                    className="w-full text-sm px-3.5 py-3 border border-[#e6d7da] rounded-[10px] bg-[#fffdfc] text-[#30272b] focus:outline-none focus:border-[#d99aaa] focus:ring-3 focus:ring-[#f5e4e6]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-extrabold text-[#57313f] block mb-1.5">
                  {isNl ? "E-mailadres *" : "Email Address *"}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full text-sm px-3.5 py-3 border border-[#e6d7da] rounded-[10px] bg-[#fffdfc] text-[#30272b] focus:outline-none focus:border-[#d99aaa] focus:ring-3 focus:ring-[#f5e4e6]"
                />
              </div>

              <div>
                <label className="text-xs font-extrabold text-[#57313f] block mb-1.5">
                  {isNl ? "Bericht / Taartwensen *" : "Inquiry Message / Cake Details *"}
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    isNl
                      ? "Vertel ons over de gewenste smaak, datum, aantal personen of dieetwensen..."
                      : "Tell us about your desired cake, pickup date, serving size, or dietary needs..."
                  }
                  className="w-full text-sm px-3.5 py-3 border border-[#e6d7da] rounded-[10px] bg-[#fffdfc] text-[#30272b] focus:outline-none focus:border-[#d99aaa] focus:ring-3 focus:ring-[#f5e4e6]"
                />
              </div>

              {/* Photo Upload Option */}
              <div>
                <label className="text-xs font-extrabold text-[#57313f] block mb-1.5">
                  {isNl ? "Foto's Uploaden (Optioneel, max 4)" : "Upload Reference Photos (Optional, up to 4)"}
                </label>
                <label className="flex flex-col items-center justify-center border border-dashed border-[#cfaeb8] hover:border-[#85465b] bg-[#fbf6f2] rounded-[14px] p-4 cursor-pointer transition">
                  <Upload className="w-5 h-5 text-[#85465b] mb-1.5" />
                  <span className="text-xs font-bold text-[#57313f]">
                    {isNl ? "Klik om foto's te kiezen" : "Click to upload cake inspiration photos"}
                  </span>
                  <span className="text-[11px] text-[#786b6e] mt-0.5">PNG, JPG, WEBP (max 3MB each)</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUpload}
                    className="hidden"
                    disabled={photos.length >= 4}
                  />
                </label>

                {photos.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
                    {photos.map((photo, idx) => (
                      <div key={idx} className="relative group rounded-[12px] overflow-hidden border border-[#eadadd] aspect-square bg-[#fbf6f2]">
                        <img src={photo.dataUrl} alt={photo.name} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removePhoto(idx)}
                          className="absolute top-1.5 right-1.5 p-1 bg-[#57313f]/80 hover:bg-[#85465b] text-white rounded-full transition cursor-pointer"
                          aria-label="Remove photo"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-6 bg-[#57313f] hover:bg-[#85465b] disabled:opacity-60 text-white font-bold text-sm rounded-full transition flex items-center justify-center gap-2 cursor-pointer hover:-translate-y-0.5"
              >
                <Send size={16} />
                {submitting
                  ? isNl ? "Verzenden..." : "Sending..."
                  : isNl ? "Verstuur Aanvraag naar Winkel" : "Send Inquiry to Shop"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
