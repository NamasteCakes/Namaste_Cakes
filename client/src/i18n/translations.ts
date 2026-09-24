// ============================================================
// Namaste Cake — Bilingual Translation Strings (EN / NL)
// ============================================================

export type Lang = "en" | "nl";

export const translations = {
  en: {
    // Navigation
    nav_home: "Home",
    nav_browse: "Browse Cakes",
    nav_custom: "Custom Builder",
    nav_dashboard: "My Orders",
    nav_shop_dashboard: "Shop Dashboard",
    nav_login: "Sign In",
    nav_logout: "Sign Out",
    nav_cart: "Cart",

    // Header / branding
    brand_name: "Namaste Cake",
    brand_tagline: "Crafted with Love & Tradition",

    // Allergy Banner
    allergy_banner: "⚠️ Allergy Alert: Our products may contain nuts, gluten, dairy, and eggs. Please inform us of any allergies when placing your order.",
    allergy_banner_close: "Dismiss",

    // Booking notice
    booking_notice: "📅 Please note: All orders must be placed at least 2 weeks in advance.",
    booking_date_hint: "Earliest available date is 14 days from today.",

    // Delivery zones
    delivery_zone_title: "Delivery Coverage",
    delivery_zone_subtitle: "We currently deliver to 3 cities. Enter your address to check eligibility.",
    delivery_zone_check: "Check my address",
    delivery_inside: "✅ Great news! We deliver to your area.",
    delivery_outside: "❌ Sorry, this address is outside our delivery zones.",
    delivery_checking: "Checking your address...",

    // Cart / Checkout
    cart_title: "Your Shopping Cart",
    cart_empty: "Your baking tray is empty!",
    cart_empty_sub: "Browse our Signature collection or design a custom cake in our studio.",
    cart_browse: "Browse signature cakes",
    cart_promo: "Promo Coupon / Discount",
    cart_promo_apply: "Apply",
    cart_promo_remove: "Remove",
    cart_schedule: "Schedule Pickup & Delivery",
    cart_pickup: "Storefront Pickup (Free)",
    cart_delivery: "Local Delivery",
    cart_address: "Delivery Address",
    cart_address_placeholder: "e.g. 123 Maple Rd, Amsterdam",
    cart_date: "Scheduled Date & Time",
    cart_notes: "Special Instruction or Gift Message",
    cart_allergy: "Allergy Information",
    cart_allergy_placeholder: "e.g. Nut allergy, lactose intolerant, gluten-free required...",
    cart_subtotal: "Cart Subtotal:",
    cart_promo_discount: "Promo Discount",
    cart_delivery_surcharge: "Delivery Surcharge:",
    cart_total: "Total Checkout Price:",
    cart_confirm: "Confirm & Schedule Order",
    cart_signin_to_schedule: "Sign In to Schedule",

    // Order success
    order_success_title: "Order Scheduled Successfully!",
    order_success_sub: "Thank you! Your order code is",
    order_success_redirect: "Redirecting you to active Order Tracking inside your dashboard...",

    // Auth modal
    auth_welcome: "Welcome Back to Namaste Cake",
    auth_create: "Create Your Account",
    auth_login_sub: "Log in to view order statuses and checkout",
    auth_register_sub: "Join us to order customized gourmet cakes",
    auth_name: "Full Name",
    auth_email: "Email Address",
    auth_phone: "Phone Number (Optional)",
    auth_password: "Password",
    auth_submit_login: "Sign In",
    auth_submit_register: "Register Account",
    auth_toggle_to_register: "Don't have an account? Sign up",
    auth_toggle_to_login: "Already have an account? Sign in",
    auth_demo_title: "🍰 Demo Quick Access Accounts",
    auth_demo_bypass: "Bypass registrations! Click any button to instantly explore full user-role views.",
    auth_demo_customer: "👩‍🍳 Customer",
    auth_demo_shopowner: "👑 Shop Owner",
    auth_profile_customer: "Customer",
    auth_profile_shopowner: "Shop Owner",
    auth_profile_hint_customer: "Order cakes & track deliveries",
    auth_profile_hint_shopowner: "Manage your bakery & orders",

    // Homepage
    hero_loading: "Preheating the ovens at Namaste Cake...",
    home_baking_title: "How We Bake",
    home_baking_sub: "Every cake is handcrafted with love, layer by layer",
    home_layer1: "Sponge Base",
    home_layer2: "Fresh Filling",
    home_layer3: "Frosting & Crumb Coat",
    home_layer4: "Final Decoration",
    home_delivery_title: "Where We Deliver",
    home_delivery_sub: "Bringing sweet happiness to 3 cities near you",
    home_utensils_title: "Our Baking Tools",

    // Product Catalog
    catalog_allergens: "Allergens",
    catalog_available: "Available",
    catalog_unavailable: "Temporarily Unavailable",

    // Footer
    footer_delivery: "Delivering to:",
    footer_rights: "All rights reserved.",
    footer_allergy_note: "⚠️ Always inform us about allergies when ordering.",
    footer_booking_note: "📅 Bookings required 2 weeks in advance.",

    // AI Chatbot
    chatbot_greeting: "Namaste! 🙏🎂 I'm Priya, your Namaste Cake assistant! I can help you pick the perfect cake, check delivery to your city, answer allergy questions, or guide you through our booking process. What brings you here today?",
    chatbot_placeholder: "Ask me anything about cakes...",
    chatbot_send: "Send",

    // Shop owner dashboard
    shop_dashboard_title: "Shop Dashboard",
    shop_today_orders: "Today's Orders",
    shop_all_orders: "All Orders",
    shop_delivery_zones: "Manage Delivery Cities",
    shop_save_zones: "Save Cities",
    shop_city_label: "City",
    shop_city_placeholder: "e.g. Amsterdam",
    shop_advanced: "Advanced Mode",
  },

  nl: {
    // Navigation
    nav_home: "Home",
    nav_browse: "Taarten Bekijken",
    nav_custom: "Taart Ontwerpen",
    nav_dashboard: "Mijn Bestellingen",
    nav_shop_dashboard: "Winkel Dashboard",
    nav_login: "Inloggen",
    nav_logout: "Uitloggen",
    nav_cart: "Winkelwagen",

    // Header / branding
    brand_name: "Namaste Cake",
    brand_tagline: "Met Liefde & Traditie Gemaakt",

    // Allergy Banner
    allergy_banner: "⚠️ Allergiewaarschuwing: Onze producten kunnen noten, gluten, zuivel en eieren bevatten. Informeer ons altijd over uw allergieën bij het plaatsen van een bestelling.",
    allergy_banner_close: "Sluiten",

    // Booking notice
    booking_notice: "📅 Let op: Alle bestellingen moeten minimaal 2 weken van tevoren worden geplaatst.",
    booking_date_hint: "De vroegst mogelijke datum is 14 dagen vanaf vandaag.",

    // Delivery zones
    delivery_zone_title: "Bezorggebied",
    delivery_zone_subtitle: "Wij bezorgen momenteel in 3 steden. Voer uw adres in om te controleren.",
    delivery_zone_check: "Controleer mijn adres",
    delivery_inside: "✅ Goed nieuws! Wij bezorgen in uw omgeving.",
    delivery_outside: "❌ Sorry, dit adres valt buiten ons bezorggebied.",
    delivery_checking: "Uw adres controleren...",

    // Cart / Checkout
    cart_title: "Uw Winkelwagen",
    cart_empty: "Uw bakplaat is leeg!",
    cart_empty_sub: "Bekijk onze signature collectie of ontwerp een taart op maat.",
    cart_browse: "Signature taarten bekijken",
    cart_promo: "Promotiecode / Korting",
    cart_promo_apply: "Toepassen",
    cart_promo_remove: "Verwijderen",
    cart_schedule: "Ophalen & Bezorging Plannen",
    cart_pickup: "Afhalen (Gratis)",
    cart_delivery: "Lokale Bezorging",
    cart_address: "Bezorgadres",
    cart_address_placeholder: "bijv. Kerkstraat 12, Amsterdam",
    cart_date: "Geplande Datum & Tijd",
    cart_notes: "Speciale Instructie of Cadeauboodschap",
    cart_allergy: "Allergische Informatie",
    cart_allergy_placeholder: "bijv. notenallergie, lactose-intolerant, glutenvrij vereist...",
    cart_subtotal: "Subtotaal:",
    cart_promo_discount: "Promotiekorting",
    cart_delivery_surcharge: "Bezorgkosten:",
    cart_total: "Totaal Prijs:",
    cart_confirm: "Bestelling Bevestigen & Plannen",
    cart_signin_to_schedule: "Inloggen om te Plannen",

    // Order success
    order_success_title: "Bestelling Succesvol Gepland!",
    order_success_sub: "Bedankt! Uw bestellingscode is",
    order_success_redirect: "U wordt doorgestuurd naar het volgen van uw bestelling...",

    // Auth modal
    auth_welcome: "Welkom Terug bij Namaste Cake",
    auth_create: "Maak Uw Account Aan",
    auth_login_sub: "Log in om bestellingsstatussen te bekijken en af te rekenen",
    auth_register_sub: "Sluit u aan om aangepaste gourmet taarten te bestellen",
    auth_name: "Volledige Naam",
    auth_email: "E-mailadres",
    auth_phone: "Telefoonnummer (Optioneel)",
    auth_password: "Wachtwoord",
    auth_submit_login: "Inloggen",
    auth_submit_register: "Account Registreren",
    auth_toggle_to_register: "Nog geen account? Registreer",
    auth_toggle_to_login: "Al een account? Inloggen",
    auth_demo_title: "🍰 Demo Snelle Toegang",
    auth_demo_bypass: "Sla registratie over! Klik op een knop om direct te verkennen.",
    auth_demo_customer: "👩‍🍳 Klant",
    auth_demo_shopowner: "👑 Winkeleigenaar",
    auth_profile_customer: "Klant",
    auth_profile_shopowner: "Winkeleigenaar",
    auth_profile_hint_customer: "Bestel taarten & volg bezorgingen",
    auth_profile_hint_shopowner: "Beheer uw bakkerij & bestellingen",

    // Homepage
    hero_loading: "De ovens worden voorverwarmd bij Namaste Cake...",
    home_baking_title: "Hoe Wij Bakken",
    home_baking_sub: "Elke taart wordt handgemaakt met liefde, laag voor laag",
    home_layer1: "Biscuitbodem",
    home_layer2: "Vers Vulling",
    home_layer3: "Glacering & Kruimellaag",
    home_layer4: "Eindversiering",
    home_delivery_title: "Waar Wij Bezorgen",
    home_delivery_sub: "Zoete geluk brengen naar 3 steden bij u in de buurt",
    home_utensils_title: "Onze Bakgereedschappen",

    // Product Catalog
    catalog_allergens: "Allergenen",
    catalog_available: "Beschikbaar",
    catalog_unavailable: "Tijdelijk Niet Beschikbaar",

    // Footer
    footer_delivery: "Bezorging naar:",
    footer_rights: "Alle rechten voorbehouden.",
    footer_allergy_note: "⚠️ Informeer ons altijd over allergieën bij het bestellen.",
    footer_booking_note: "📅 Reserveringen 2 weken van tevoren vereist.",

    // AI Chatbot
    chatbot_greeting: "Namaste! 🙏🎂 Ik ben Priya, uw Namaste Cake assistent! Ik kan u helpen de perfecte taart te kiezen, bezorging naar uw stad te controleren, allergievragen te beantwoorden of u begeleiden door ons boekingsproces. Waarmee kan ik u helpen?",
    chatbot_placeholder: "Stel mij een vraag over taarten...",
    chatbot_send: "Verzenden",

    // Shop owner dashboard
    shop_dashboard_title: "Winkel Dashboard",
    shop_today_orders: "Bestellingen van Vandaag",
    shop_all_orders: "Alle Bestellingen",
    shop_delivery_zones: "Bezorgsteden Beheren",
    shop_save_zones: "Steden Opslaan",
    shop_city_label: "Stad",
    shop_city_placeholder: "bijv. Amsterdam",
    shop_advanced: "Geavanceerde Modus",
  },
} as const;

export type TranslationKey = keyof typeof translations.en;
