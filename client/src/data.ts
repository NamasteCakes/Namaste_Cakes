import { Product, CustomCakeOptions, HomepageContent, Coupon, InventoryItem } from "./types";

export const DEFAULT_HOMEPAGE: HomepageContent = {
  heroTitle: "Artisanal Cakes Crafted with Love",
  heroSubtitle: "Indulge in our exquisite hand-baked custom cakes, cupcakes, and seasonal pastries designed for life's most beautiful celebrations.",
  heroTagline: "Sweetening your milestones, one slice at a time.",
  heroImage: "https://images.unsplash.com/photo-1535141192574-5d4897c13636?auto=format&fit=crop&w=1200&q=80",
  aboutText: "Welcome to Sweet Delight Bakery, where culinary passion meets artistic expression. Founded in 2018, we specialize in high-quality, handcrafted custom cakes made from the finest organic ingredients. From breathtaking wedding cakes to playful birthday treats and allergy-friendly bakes, our master decorators bring your dream creations to life.",
  testimonials: [
    {
      id: "t1",
      author: "Eleanor Vance",
      role: "Bride",
      rating: 5,
      text: "The custom wedding cake was a absolute masterpiece! Not only was it visually stunning, but the combination of lemon curd and vanilla bean sponge was incredibly moist. Our guests are still talking about it!"
    },
    {
      id: "t2",
      author: "Marcus Brody",
      role: "Parent",
      rating: 5,
      text: "Ordered a custom space-themed birthday cake for my son. The attention to detail on the solar system was outstanding, and the customer service from the staff was so helpful. Highly recommend Sweet Delight!"
    },
    {
      id: "t3",
      author: "Sarah Jenkins",
      role: "Local Event Planner",
      rating: 5,
      text: "As an event coordinator, I have worked with many bakeries, but none match Sweet Delight's professionalism, reliability, and sheer deliciousness. Their eggless and vegan options are also crowd favorites!"
    }
  ],
  gallery: [
    {
      id: "g1",
      url: "https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=600&q=80",
      caption: "Floral Dream Wedding Cake"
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
    id: "p1",
    name: "Classic Triple Chocolate Drip Cake",
    description: "Layers of decadent dark chocolate sponge filled with rich milk chocolate ganache, frosted with smooth Belgian chocolate buttercream, and finished with a glossy dark chocolate drip and chocolate curls.",
    price: 45.0,
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80",
    category: "Signature",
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
    ]
  },
  {
    id: "p2",
    name: "Enchanted Garden Wedding Cake",
    description: "Elegant 3-tier celebration cake featuring layers of Madagascar vanilla bean sponge and organic raspberry compote, wrapped in velvet-smooth Swiss meringue buttercream and adorned with fresh, edible pastel blossoms.",
    price: 180.0,
    image: "https://images.unsplash.com/photo-1535141192574-5d4897c13636?auto=format&fit=crop&w=800&q=80",
    category: "Wedding",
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
        text: "Beyond beautiful and tasted like heaven. Thank you Sweet Delight for making our wedding day perfect!",
        createdAt: "2026-06-25T18:15:00Z",
        approved: true
      }
    ]
  },
  {
    id: "p3",
    name: "Vegan Strawberry Shortcake Delight",
    description: "An incredibly fluffy and delicious 100% plant-based sponge cake, layered with organic freshly sliced California strawberries and whipped coconut vanilla cream. Egg-free, dairy-free, yet utterly rich in taste.",
    price: 48.0,
    image: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=800&q=80",
    category: "Vegan & Gluten-Free",
    flavors: ["Vegan Vanilla Sponge", "Whipped Coconut Vanilla Cream"],
    sizes: ["6 inch (serves 8-10)", "8 inch (serves 12-16)"],
    allergens: ["Wheat/Gluten (Soy-free, Nut-free)"],
    available: true,
    rating: 4.8,
    reviews: [
      {
        id: "r4",
        customerName: "Aris Thorne",
        rating: 5,
        text: "As someone with a severe dairy allergy, finding a cake this delicious is rare. It was loved by vegans and non-vegans alike!",
        createdAt: "2026-07-02T10:45:00Z",
        approved: true
      }
    ]
  },
  {
    id: "p4",
    name: "Zesty Lemon Blueberry Sunshine Cake",
    description: "Light lemon-infused buttermilk cake speckled with sweet mountain blueberries, layered with smooth lemon curd and finished with a whipped lavender cream cheese frosting.",
    price: 42.0,
    image: "https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?auto=format&fit=crop&w=800&q=80",
    category: "Signature",
    flavors: ["Zesty Lemon Buttermilk Sponge", "Blueberry Lavender Frosting"],
    sizes: ["6 inch (serves 8-10)", "8 inch (serves 12-16)"],
    allergens: ["Wheat/Gluten", "Dairy", "Eggs"],
    available: true,
    rating: 4.7,
    reviews: [
      {
        id: "r5",
        customerName: "Sam Rutherford",
        rating: 4.5,
        text: "Super refreshing lemon flavor, beautifully balanced with the sweet blueberry curd. Perfect summer dessert.",
        createdAt: "2026-07-08T14:20:00Z",
        approved: true
      }
    ]
  },
  {
    id: "p5",
    name: "Red Velvet Romance Drip",
    description: "Classic crimson velvet sponge with a touch of cocoa, filled and coated with our signature whipped cream cheese frosting, topped with handcrafted red velvet truffles and white chocolate glaze.",
    price: 46.0,
    image: "https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&w=800&q=80",
    category: "Birthday",
    flavors: ["Red Velvet Sponge", "Signature Cream Cheese Frosting"],
    sizes: ["6 inch (serves 8-10)", "8 inch (serves 12-16)", "10 inch (serves 20-25)"],
    allergens: ["Wheat/Gluten", "Dairy", "Eggs"],
    available: true,
    rating: 4.9,
    reviews: []
  },
  {
    id: "p6",
    name: "Pastel Perfection Cupcake Dozen",
    description: "An assortment of 12 gourmet cupcakes: 4 Chocolate Fudge, 4 Vanilla Bean Raspberry, and 4 Meyer Lemon Blackberry. Each topped with a velvety swirl of meringue buttercream and sprinkles.",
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
        text: "Brought these to an office party and they disappeared in 5 minutes! Super light, fluffy, and look incredibly cute.",
        createdAt: "2026-07-10T09:15:00Z",
        approved: true
      }
    ]
  }
];

export const DEFAULT_CUSTOM_OPTIONS: CustomCakeOptions = {
  shapes: ["Round", "Square", "Heart", "Hexagon"],
  tiers: [
    { count: 1, multiplier: 1.0 },
    { count: 2, multiplier: 1.8 },
    { count: 3, multiplier: 2.6 }
  ],
  flavors: [
    { name: "Rich Chocolate Fudge Sponge", price: 25.0 },
    { name: "Madagascar Vanilla Bean Sponge", price: 20.0 },
    { name: "Red Velvet Sponge", price: 25.0 },
    { name: "Zesty Meyer Lemon Sponge", price: 22.0 },
    { name: "Matcha Green Tea Sponge", price: 28.0 },
    { name: "Gluten-Free Almond Almond Vanilla", price: 30.0 },
    { name: "Vegan Spiced Carrot & Walnut Sponge", price: 30.0 }
  ],
  fillings: [
    { name: "Fresh Raspberry Compote", price: 8.0 },
    { name: "Salted Caramel Drizzle", price: 6.0 },
    { name: "Dark Chocolate Ganache", price: 10.0 },
    { name: "Meyer Lemon Curd", price: 8.0 },
    { name: "Creamy Vanilla Bean Pastry Custard", price: 7.0 },
    { name: "Whipped Coconut Vanilla Cream (Vegan)", price: 9.0 }
  ],
  frostings: [
    { name: "Swiss Meringue Buttercream", price: 10.0 },
    { name: "Rich Belgian Chocolate Fudge Buttercream", price: 12.0 },
    { name: "Signature Whipped Cream Cheese Frosting", price: 11.0 },
    { name: "Smooth Rolled Fondant (Premium Finish)", price: 20.0 },
    { name: "Fluffy Coconut Dream Frosting (Vegan)", price: 12.0 }
  ],
  toppings: [
    { name: "Fresh Organic Berries (Strawberry & Blackberry)", price: 10.0 },
    { name: "Edible 24K Gold Leaf Details", price: 25.0 },
    { name: "Macarons & Buttercream Swirls", price: 12.0 },
    { name: "Edible Pastel Sugar Flowers", price: 15.0 },
    { name: "Glitter Sparkles & Rainbow Sprinkles", price: 5.0 },
    { name: "Crushed Roasted Pistachios & Almonds", price: 8.0 }
  ]
};

export const DEFAULT_COUPONS: Coupon[] = [
  { id: "c1", code: "WELCOME10", discountPercent: 10, active: true },
  { id: "c2", code: "SWEETCAKE", discountPercent: 15, active: true },
  { id: "c3", code: "ADMINVIP", discountPercent: 50, active: true }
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
