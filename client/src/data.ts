import { Product, CustomCakeOptions, HomepageContent, Coupon, InventoryItem, FestivalEvent, AddonGiftItem } from "./types";

export const DEFAULT_HOMEPAGE: HomepageContent = {
  heroTitle: "Baked with love",
  heroSubtitle: "Indulge in our exquisite hand-baked custom cakes, cupcakes, and seasonal pastries designed for life's most beautiful celebrations.",
  heroTagline: "Baked with love — Sweetening your milestones, one slice at a time.",
  heroImage: "https://images.unsplash.com/photo-1535141192574-5d4897c13636?auto=format&fit=crop&w=1200&q=80",
  aboutText: "Welcome to Namaste Cake Bakery, where culinary passion meets artistic expression. We specialize in high-quality, handcrafted custom cakes made from the finest organic ingredients. From breathtaking celebration cakes to playful birthday treats and allergy-friendly bakes, our master decorators bring your dream creations to life.",
  testimonials: [
    {
      id: "t1",
      author: "Eleanor Vance",
      role: "Event Host",
      rating: 5,
      text: "The custom celebration cake was an absolute masterpiece! Not only was it visually stunning, but the combination of lemon curd and vanilla bean sponge was incredibly moist. Our guests are still talking about it!"
    },
    {
      id: "t2",
      author: "Marcus Brody",
      role: "Parent",
      rating: 5,
      text: "Ordered a custom space-themed birthday cake for my son. The attention to detail on the solar system was outstanding, and the customer service was so helpful. Highly recommend Namaste Cake!"
    },
    {
      id: "t3",
      author: "Sarah Jenkins",
      role: "Local Event Planner",
      rating: 5,
      text: "As an event coordinator, I have worked with many bakeries, but none match Namaste Cake's professionalism, reliability, and sheer deliciousness. Their eggless and sugarless options are crowd favorites!"
    }
  ],
  gallery: [
    {
      id: "g1",
      url: "https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=600&q=80",
      caption: "Floral Dream Celebration Cake"
    },
    {
      id: "g2",
      url: "https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=600&q=80",
      caption: "Signature Pastel Cupcakes"
    },
    {
      id: "g3",
      url: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80",
      caption: "Triple Chocolate Celebration Cake"
    },
    {
      id: "g4",
      url: "https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&w=600&q=80",
      caption: "Golden Macaron Drip Cake"
    }
  ]
};

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: "bento-1",
    name: "Korean Pastel Heart Bento Cake",
    description: "Adorable 4-inch mini bento cake in an eco-friendly clamshell box. Delicate vanilla sponge layered with fresh strawberry compote, coated in pastel pink Swiss meringue and hand-piped vintage heart scrolls. Ready in 24 hours!",
    price: 18.50,
    image: "https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=800&q=80",
    category: "Bento Cakes (Off the Shelf)",
    flavors: ["Vanilla Sponge", "Strawberry Jam Filling", "Swiss Meringue"],
    sizes: ["4 inch Bento (serves 1-2)"],
    allergens: ["Wheat/Gluten", "Dairy", "Eggs"],
    available: true,
    rating: 5.0,
    reviews: [
      {
        id: "rb1",
        customerName: "Sophie Van Dijk",
        rating: 5,
        text: "The cutest bento cake ever! Tasted so fresh and moist, perfect gift.",
        createdAt: "2026-09-15T10:00:00Z",
        approved: true
      }
    ],
    isEggless: false,
    isSugarless: false,
    isExpress2Hour: false,
    recipientTags: ["For Her", "For Kids"],
    occasionTags: ["Birthday", "Anniversary"]
  },
  {
    id: "bento-2",
    name: "Chocolate Ganache Teddy Bento Cake",
    description: "Decadent 4-inch Belgian chocolate sponge filled with silky chocolate ganache, topped with a cute hand-piped teddy bear and chocolate rainbow sprinkles. Perfect 24-hour off-the-shelf treat.",
    price: 19.50,
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80",
    category: "Bento Cakes (Off the Shelf)",
    flavors: ["Chocolate Sponge", "Chocolate Ganache"],
    sizes: ["4 inch Bento (serves 1-2)"],
    allergens: ["Wheat/Gluten", "Dairy", "Eggs"],
    available: true,
    rating: 4.9,
    reviews: [],
    isEggless: false,
    isSugarless: false,
    isExpress2Hour: false,
    recipientTags: ["For Kids", "For Him"],
    occasionTags: ["Birthday"]
  },
  {
    id: "bento-3",
    name: "Eggless Daisy Vanilla Bento Cake",
    description: "Fluffy 100% eggless vanilla sponge with smooth mango cream filling, adorned with cheerful yellow & white daisies. Ready with 24 hours advance order.",
    price: 20.00,
    image: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=800&q=80",
    category: "Bento Cakes (Off the Shelf)",
    flavors: ["Eggless Sponge", "Mango Cream"],
    sizes: ["4 inch Bento (serves 1-2)"],
    allergens: ["Wheat/Gluten (Eggless)"],
    available: true,
    rating: 5.0,
    reviews: [],
    isEggless: true,
    isSugarless: false,
    isExpress2Hour: false,
    recipientTags: ["For Her", "For Parents"],
    occasionTags: ["Birthday", "Mother's Day"]
  },
  {
    id: "p1",
    name: "Classic Triple Chocolate Drip Cake",
    description: "Layers of decadent dark chocolate sponge filled with rich milk chocolate ganache, frosted with smooth Belgian chocolate buttercream, and finished with a glossy dark chocolate drip and chocolate curls.",
    price: 45.0,
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80",
    category: "Bento Cakes (Off the Shelf)",
    flavors: ["Rich Chocolate Sponge", "Belgian Chocolate Buttercream"],
    sizes: ["6 inch (serves 8-10)", "8 inch (serves 12-16)", "10 inch (serves 20-25)"],
    allergens: ["Wheat/Gluten", "Dairy", "Eggs"],
    available: true,
    rating: 4.9,
    reviews: [
      {
        id: "r1",
        customerName: "David Miller",
        rating: 5,
        text: "The best chocolate cake I have ever eaten. Absolutely perfect balance of sweetness and rich cocoa flavor.",
        createdAt: "2026-07-01T12:00:00Z",
        approved: true
      },
      {
        id: "r2",
        customerName: "Jessica Lee",
        rating: 4.8,
        text: "Incredibly moist and delicious. Ideal for chocoholics!",
        createdAt: "2026-07-05T15:30:00Z",
        approved: true
      }
    ],
    isEggless: false,
    isSugarless: false,
    isExpress2Hour: true,
    recipientTags: ["For Him", "For Her", "For Kids"],
    occasionTags: ["Birthday", "Father's Day", "Dashain"]
  },
  {
    id: "p2",
    name: "Enchanted Garden Celebration Cake",
    description: "Elegant 3-tier celebration cake featuring layers of Madagascar vanilla bean sponge and organic raspberry compote, wrapped in velvet-smooth Swiss meringue buttercream and adorned with fresh, edible pastel blossoms.",
    price: 180.0,
    image: "https://images.unsplash.com/photo-1535141192574-5d4897c13636?auto=format&fit=crop&w=800&q=80",
    category: "Celebration",
    flavors: ["Madagascar Vanilla Bean Sponge", "Organic Raspberry Compote"],
    sizes: ["3-Tier Compact (serves 30-40)", "3-Tier Grand (serves 60-80)"],
    allergens: ["Wheat/Gluten", "Dairy", "Eggs"],
    available: true,
    rating: 5.0,
    reviews: [
      {
        id: "r3",
        customerName: "Olivia Smith",
        rating: 5,
        text: "Beyond beautiful and tasted like heaven. Thank you Namaste Cake for making our special day perfect!",
        createdAt: "2026-06-25T18:15:00Z",
        approved: true
      }
    ],
    isEggless: true,
    isSugarless: false,
    isExpress2Hour: false,
    recipientTags: ["For Her", "For Parents"],
    occasionTags: ["Celebration", "Anniversary", "Mother's Day"]
  },
  {
    id: "p3",
    name: "Vegan & Eggless Strawberry Delight",
    description: "An incredibly fluffy 100% plant-based and eggless sponge cake, layered with organic freshly sliced strawberries and whipped coconut vanilla cream. Egg-free, dairy-free, utterly divine.",
    price: 48.0,
    image: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=800&q=80",
    category: "Vegan & Gluten-Free",
    flavors: ["Vegan Eggless Vanilla Sponge", "Whipped Coconut Cream"],
    sizes: ["6 inch (serves 8-10)", "8 inch (serves 12-16)"],
    allergens: ["Wheat/Gluten (Soy-free, Nut-free)"],
    available: true,
    rating: 4.8,
    reviews: [
      {
        id: "r4",
        customerName: "Aris Thorne",
        rating: 5,
        text: "As someone with egg & dairy allergies, finding a cake this delicious is rare!",
        createdAt: "2026-07-02T10:45:00Z",
        approved: true
      }
    ],
    isEggless: true,
    isSugarless: false,
    isExpress2Hour: true,
    recipientTags: ["For Her", "For Kids"],
    occasionTags: ["Teej", "Birthday", "Mother's Day"]
  },
  {
    id: "p4",
    name: "Sugar-Free Zesty Lemon Sunshine",
    description: "Light stevia-sweetened lemon buttermilk cake speckled with sweet mountain blueberries, layered with sugarless lemon curd and whipped lavender cream.",
    price: 44.0,
    image: "https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?auto=format&fit=crop&w=800&q=80",
    category: "Signature",
    flavors: ["Sugarless Lemon Sponge", "Blueberry Lavender Cream"],
    sizes: ["6 inch (serves 8-10)", "8 inch (serves 12-16)"],
    allergens: ["Wheat/Gluten", "Dairy", "Eggs"],
    available: true,
    rating: 4.7,
    reviews: [
      {
        id: "r5",
        customerName: "Sam Rutherford",
        rating: 4.5,
        text: "Super refreshing lemon flavor with zero added sugar!",
        createdAt: "2026-07-08T14:20:00Z",
        approved: true
      }
    ],
    isEggless: true,
    isSugarless: true,
    isExpress2Hour: true,
    recipientTags: ["For Parents", "For Him"],
    occasionTags: ["Father's Day", "Kuse Aunsi", "Birthday"]
  },
  {
    id: "p5",
    name: "Red Velvet Romance Drip",
    description: "Classic crimson velvet sponge with a touch of cocoa, filled and coated with our signature whipped cream cheese frosting, topped with handcrafted red velvet truffles.",
    price: 46.0,
    image: "https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&w=800&q=80",
    category: "Birthday",
    flavors: ["Red Velvet Sponge", "Signature Cream Cheese Frosting"],
    sizes: ["6 inch (serves 8-10)", "8 inch (serves 12-16)", "10 inch (serves 20-25)"],
    allergens: ["Wheat/Gluten", "Dairy", "Eggs"],
    available: true,
    rating: 4.9,
    reviews: [],
    isEggless: false,
    isSugarless: false,
    isExpress2Hour: true,
    recipientTags: ["For Her", "For Him"],
    occasionTags: ["Valentine's Day", "Anniversary", "Birthday"]
  },
  {
    id: "p6",
    name: "Pastel Perfection Cupcake Dozen",
    description: "An assortment of 12 gourmet cupcakes: 4 Chocolate Fudge, 4 Vanilla Bean Raspberry, and 4 Meyer Lemon Blackberry. Each topped with a velvety swirl of buttercream.",
    price: 36.0,
    image: "https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=800&q=80",
    category: "Cupcakes",
    flavors: ["Vanilla Sponge", "Chocolate Sponge", "Lemon Sponge"],
    sizes: ["Box of 12 Cupcakes"],
    allergens: ["Wheat/Gluten", "Dairy", "Eggs"],
    available: true,
    rating: 4.9,
    reviews: [
      {
        id: "r6",
        customerName: "Lucas Grey",
        rating: 5,
        text: "Brought these to an office party and they disappeared in 5 minutes!",
        createdAt: "2026-07-10T09:15:00Z",
        approved: true
      }
    ],
    isEggless: true,
    isSugarless: false,
    isExpress2Hour: true,
    recipientTags: ["For Kids", "For Him", "For Her"],
    occasionTags: ["Easter", "Christmas", "Tihar", "Birthday"]
  }
];

export const DEFAULT_FESTIVALS: FestivalEvent[] = [
  {
    id: "f_teej",
    title: "🌸 Teej Celebration Special",
    date: "Nepali BS Calendar",
    type: "nepal",
    bannerText: "Teej Festival: Enjoy 15% OFF Eggless Cakes & Sweets! Use code: TEEJ15",
    code: "TEEJ15",
    discountPercent: 15,
    image: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=600&q=80",
    active: true
  },
  {
    id: "f_dashain",
    title: "🪔 Bada Dashain Grand Festival",
    date: "Nepali BS Calendar",
    type: "nepal",
    bannerText: "Vijaya Dashami: Pre-order Festival Cakes & Get Free Delivery across all zones!",
    code: "DASHAIN2026",
    discountPercent: 10,
    image: "https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=600&q=80",
    active: true
  },
  {
    id: "f_fathers_day",
    title: "👨‍👧‍👦 Father's Day (Kuse Aunsi & AD)",
    date: "Dual Festival Calendar",
    type: "nepal",
    bannerText: "Father's Day Special: Custom Photo Cakes & Espresso Drips 10% OFF! Code: DAD10",
    code: "DAD10",
    discountPercent: 10,
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80",
    active: true
  },
  {
    id: "f_christmas",
    title: "🎄 Christmas & Holiday Magic",
    date: "Western AD Calendar",
    type: "western",
    bannerText: "Christmas Magic: 20% OFF Holiday Yule Logs & Cupcake Boxes! Code: XMAS20",
    code: "XMAS20",
    discountPercent: 20,
    image: "https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=600&q=80",
    active: true
  },
  {
    id: "f_mothers_day",
    title: "💐 Mother's Day Special",
    date: "Western AD Calendar",
    type: "western",
    bannerText: "Mother's Day: Free Fresh Flower Bouquet with every Floral Cake order!",
    code: "MOMFLOWER",
    discountPercent: 15,
    image: "https://images.unsplash.com/photo-1535141192574-5d4897c13636?auto=format&fit=crop&w=600&q=80",
    active: true
  }
];

export const DEFAULT_ADDONS: AddonGiftItem[] = [
  {
    id: "ad_candles",
    name: "Golden Celebration Candle Set (Pack of 12)",
    price: 3.50,
    quantity: 1,
    image: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=400&q=80"
  },
  {
    id: "ad_roses",
    name: "Deluxe Fresh Red Rose Bouquet",
    price: 18.00,
    quantity: 1,
    image: "https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=400&q=80"
  },
  {
    id: "ad_champagne",
    name: "Non-Alcoholic Sparkling Apple Champagne (750ml)",
    price: 12.50,
    quantity: 1,
    image: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=400&q=80"
  },
  {
    id: "ad_teddy",
    name: "Soft & Cuddly Plush Teddy Bear (25cm)",
    price: 9.50,
    quantity: 1,
    image: "https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=400&q=80"
  },
  {
    id: "ad_card",
    name: "Handwritten Customized Greeting Card",
    price: 2.50,
    quantity: 1,
    image: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=400&q=80"
  },
  {
    id: "ad_party_pack",
    name: "Party Confetti Poppers & Birthday Crown Pack",
    price: 4.50,
    quantity: 1,
    image: "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=400&q=80"
  }
];

export const DEFAULT_CUSTOM_OPTIONS: CustomCakeOptions = {
  shapes: ["Round", "Heart", "Square"],
  tiers: [
    { count: 1, multiplier: 1.0 },
    { count: 2, multiplier: 1.8 },
    { count: 3, multiplier: 2.6 }
  ],
  flavors: [
    { name: "Chocolate Sponge", price: 25.0 },
    { name: "Eggless Sponge", price: 28.0 },
    { name: "Vanilla Sponge", price: 20.0 }
  ],
  fillings: [
    { name: "Chocolate", price: 8.0 },
    { name: "Vanilla", price: 7.0 },
    { name: "Vanilla with Strawberry jam", price: 9.0 },
    { name: "Mango Cream", price: 9.0 },
    { name: "Chocolate Ganache", price: 10.0 }
  ],
  frostings: [
    { name: "Buttercream", price: 10.0 },
    { name: "Swiss Meringue", price: 12.0 },
    { name: "Signature Whipped Cream", price: 11.0 },
    { name: "Ganache", price: 12.0 }
  ],
  toppings: [
    { name: "Rainbow Sprinkles", price: 4.0 },
    { name: "Fresh Organic Berries", price: 8.0 },
    { name: "Edible 24K Gold Leaf Details", price: 15.0 }
  ]
};

export const DEFAULT_COUPONS: Coupon[] = [
  { id: "c1", code: "WELCOME10", discountPercent: 10, active: true },
  { id: "c2", code: "SWEETCAKE", discountPercent: 15, active: true },
  { id: "c3", code: "TEEJ15", discountPercent: 15, active: true },
  { id: "c4", code: "DAD10", discountPercent: 10, active: true },
  { id: "c5", code: "XMAS20", discountPercent: 20, active: true },
  { id: "c6", code: "ADMINVIP", discountPercent: 50, active: true }
];

export const DEFAULT_INVENTORY: InventoryItem[] = [
  { id: "i1", name: "Madagascar Vanilla Bean Extract", stockLevel: "Normal", quantity: 15, unit: "liters", lastUpdated: "2026-07-12" },
  { id: "i2", name: "Belgian Organic Cocoa Powder", stockLevel: "Normal", quantity: 45, unit: "kg", lastUpdated: "2026-07-12" },
  { id: "i3", name: "Premium Swiss Unsalted Butter", stockLevel: "Low", quantity: 8, unit: "kg", lastUpdated: "2026-07-12" },
  { id: "i4", name: "Organic Farm Eggs", stockLevel: "Normal", quantity: 300, unit: "units", lastUpdated: "2026-07-12" },
  { id: "i5", name: "High-Grade Cake Pastry Flour", stockLevel: "Normal", quantity: 120, unit: "kg", lastUpdated: "2026-07-11" },
  { id: "i6", name: "Edible 24K Gold Leaves", stockLevel: "Low", quantity: 5, unit: "sheets", lastUpdated: "2026-07-10" },
  { id: "i7", name: "Gluten-Free Almond Meal", stockLevel: "Out of Stock", quantity: 0, unit: "kg", lastUpdated: "2026-07-12" }
];

