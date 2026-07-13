import React, { useState } from "react";
import { Search, SlidersHorizontal, Star, MessageSquare, Plus, Check, Eye, AlertTriangle, X, Heart } from "lucide-react";
import { Product, User, Review } from "../types";

interface ProductCatalogProps {
  products: Product[];
  onAddToCart: (item: any) => void;
  user: User | null;
  onRefreshProducts: () => void;
  onToggleWishlist: (productId: string) => void;
}

export default function ProductCatalog({ products, onAddToCart, user, onRefreshProducts, onToggleWishlist }: ProductCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOption, setSortOption] = useState("popularity");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Detail Modal specific states
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedFlavor, setSelectedFlavor] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");
  const [isAdded, setIsAdded] = useState(false);

  const categories = ["All", "Signature", "Wedding", "Birthday", "Vegan & Gluten-Free", "Cupcakes"];

  // Filter products
  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === "All" || p.category === selectedCategory;
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortOption === "price-low") return a.price - b.price;
    if (sortOption === "price-high") return b.price - a.price;
    if (sortOption === "rating") return b.rating - a.rating;
    return b.rating - a.rating; // Default popularity/rating
  });

  const handleOpenProduct = (product: Product) => {
    setSelectedProduct(product);
    setSelectedSize(product.sizes[0] || "Standard");
    setSelectedFlavor(product.flavors[0] || "Standard");
    setReviewText("");
    setReviewError("");
    setReviewSuccess("");
  };

  const handleAddToCart = (product: Product) => {
    // Sizing price offset calculation
    let finalPrice = product.price;
    if (selectedSize.includes("8 inch")) finalPrice += 10;
    if (selectedSize.includes("10 inch")) finalPrice += 20;
    if (selectedSize.includes("serves 60-80")) finalPrice += 120; // Grand wedding

    const cartItem = {
      id: product.id + "-" + selectedSize.replace(/\s+/g, ""),
      name: product.name,
      price: finalPrice,
      quantity: 1,
      image: product.image,
      flavor: selectedFlavor,
      size: selectedSize,
      isCustom: false,
    };

    onAddToCart(cartItem);
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
    }, 3000);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    setReviewError("");
    setReviewSuccess("");

    if (!user) {
      setReviewError("You must be signed in to submit a review.");
      return;
    }

    try {
      const token = localStorage.getItem("sweet_delight_token");
      const res = await fetch(`/api/products/${selectedProduct?.id}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rating: reviewRating, text: reviewText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit review");

      setReviewSuccess("Review submitted successfully! Thank you.");
      setReviewText("");
      onRefreshProducts(); // Reload product list with new reviews
      
      // Local update to selectedProduct view
      if (selectedProduct) {
        const updatedProduct = {
          ...selectedProduct,
          reviews: [data, ...selectedProduct.reviews],
        };
        setSelectedProduct(updatedProduct);
      }
    } catch (err: any) {
      setReviewError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Category filters list */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none whitespace-nowrap">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all border cursor-pointer ${
              selectedCategory === cat
                ? "bg-pink-600 text-white border-pink-600 shadow-md shadow-pink-100"
                : "bg-white text-amber-950 border-amber-100 hover:bg-amber-50"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Search & Sort Panel */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white border border-amber-100 p-4 rounded-2xl shadow-sm">
        <div className="relative w-full sm:max-w-md">
          <span className="absolute inset-y-0 left-3 flex items-center text-amber-900/40">
            <Search size={16} />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search our gourmet bakes (chocolate, red velvet...)"
            className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-amber-50/20 border border-amber-200 focus:border-pink-300 focus:outline-none focus:ring-1 focus:ring-pink-300 rounded-xl text-amber-950"
          />
        </div>

        <div className="flex gap-2 w-full sm:w-auto items-center shrink-0">
          <SlidersHorizontal size={14} className="text-amber-900/60" />
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="w-full sm:w-auto bg-amber-50/20 border border-amber-200 py-1.5 px-3 rounded-xl text-xs sm:text-sm text-amber-950 font-medium focus:outline-none"
          >
            <option value="popularity">Sort: Popularity</option>
            <option value="rating">Sort: Customer Rating</option>
            <option value="price-low">Sort: Price (Low to High)</option>
            <option value="price-high">Sort: Price (High to Low)</option>
          </select>
        </div>
      </div>

      {/* Grid of Products */}
      {sortedProducts.length === 0 ? (
        <div className="text-center py-16 bg-white border border-amber-100 rounded-3xl p-6">
          <span className="text-3xl">🧁</span>
          <h3 className="font-serif text-lg font-semibold text-amber-950 mt-2">No cakes found</h3>
          <p className="text-xs sm:text-sm text-amber-900/60 mt-1">We couldn't find any cakes matching your query. Try a different filter or search term!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedProducts.map((product) => (
            <div
              key={product.id}
              className="group bg-white border border-amber-100/80 rounded-3xl shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col h-full hover:scale-[1.01]"
            >
              
              {/* Product Image */}
              <div className="relative aspect-video w-full overflow-hidden bg-amber-100/20">
                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                  className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-3 left-3 bg-amber-50/95 text-amber-950 px-2.5 py-1 text-[10px] font-mono tracking-wider uppercase font-semibold rounded-full border border-amber-100">
                  {product.category}
                </span>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleWishlist(product.id);
                  }}
                  className="absolute top-3 right-3 p-1.5 bg-white/95 hover:bg-white text-pink-600 hover:text-pink-700 rounded-full border border-pink-100 shadow-xs transition-all cursor-pointer hover:scale-110 z-10"
                  title={user?.wishlist?.includes(product.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                >
                  <Heart
                    size={16}
                    className={user?.wishlist?.includes(product.id) ? "fill-pink-600 text-pink-600" : "text-pink-600"}
                  />
                </button>
              </div>

              {/* Card Contents */}
              <div className="p-5 flex-1 flex flex-col space-y-2">
                <h3 className="font-serif font-bold text-base sm:text-lg text-amber-950 leading-tight group-hover:text-pink-600 transition-colors">
                  {product.name}
                </h3>

                {/* Average star rating */}
                <div className="flex items-center gap-1.5 pt-0.5">
                  <div className="flex text-yellow-500">
                    {Array.from({ length: 5 }).map((_, i) => {
                      const roundedRating = Math.round(product.rating || 5);
                      return (
                        <Star
                          key={i}
                          size={11}
                          className={i < roundedRating ? "fill-current text-yellow-500" : "text-amber-200"}
                        />
                      );
                    })}
                  </div>
                  <span className="text-[11px] text-amber-950 font-bold font-mono">
                    {product.rating?.toFixed(1) || "5.0"}
                  </span>
                  <span className="text-[10px] text-amber-900/50">
                    ({product.reviews?.filter(r => r.approved).length || 0})
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-amber-900/70 leading-relaxed flex-1 line-clamp-2">
                  {product.description}
                </p>
                
                {/* Allergens warning tags */}
                {product.allergens?.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {product.allergens.map((allergen, idx) => (
                      <span key={idx} className="text-[9px] font-semibold text-amber-900/50 bg-amber-100/50 px-2 py-0.5 rounded-full">
                        {allergen}
                      </span>
                    ))}
                  </div>
                )}

                {/* Pricing & Add block */}
                <div className="flex items-center justify-between pt-3 border-t border-amber-50">
                  <div>
                    <span className="text-[10px] text-amber-900/50 block">Base Price</span>
                    <span className="text-xl font-serif font-bold text-pink-600">${product.price.toFixed(2)}</span>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => handleOpenProduct(product)}
                      className="p-2.5 bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200 rounded-xl transition-all cursor-pointer"
                      title="View Details"
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      onClick={() => {
                        handleOpenProduct(product);
                      }}
                      className="px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white font-semibold text-xs rounded-xl transition-all flex items-center gap-1.5 cursor-pointer hover:scale-[1.02]"
                    >
                      <Plus size={14} />
                      Configure
                    </button>
                  </div>
                </div>

              </div>

            </div>
          ))}
        </div>
      )}

      {/* Product Details & Sizing Dialog Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="relative w-full max-w-3xl h-[90vh] md:h-auto md:max-h-[90vh] overflow-y-auto bg-amber-50 border-2 border-amber-100 rounded-3xl shadow-2xl p-6 md:p-8 animate-in fade-in zoom-in-95">
            
            {/* Close */}
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-4 p-2 text-amber-900/60 hover:text-amber-950 hover:bg-amber-100 rounded-full transition-colors"
            >
              <X size={20} />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start mt-4">
              
              {/* Product Image and description */}
              <div className="space-y-4">
                <div className="aspect-video w-full rounded-2xl overflow-hidden bg-amber-100 border border-amber-200">
                  <img
                    src={selectedProduct.image}
                    alt={selectedProduct.name}
                    className="object-cover w-full h-full"
                  />
                </div>
                <div>
                  <span className="text-xs font-semibold text-pink-600 tracking-wide font-mono uppercase bg-pink-50 px-2.5 py-1 rounded-full">{selectedProduct.category}</span>
                  <h2 className="text-2xl font-serif font-bold text-amber-950 mt-2">{selectedProduct.name}</h2>
                  <p className="text-xs sm:text-sm text-amber-900/80 leading-relaxed mt-2">{selectedProduct.description}</p>
                </div>

                {selectedProduct.allergens?.length > 0 && (
                  <div className="p-3.5 bg-yellow-50 border border-yellow-200 rounded-2xl flex items-start gap-2 text-xs text-yellow-900">
                    <AlertTriangle size={16} className="text-yellow-600 shrink-0 mt-0.5" />
                    <div>
                      <strong>Allergen Warning:</strong> This product contains: {selectedProduct.allergens.join(", ")}. Prepared in a bakery that handles nuts, dairy, and wheat.
                    </div>
                  </div>
                )}
              </div>

              {/* Sizing, config, and Reviews */}
              <div className="space-y-6">
                
                {/* Configuration options */}
                <div className="space-y-4 bg-white border border-amber-100 rounded-2xl p-5 shadow-sm">
                  <h4 className="font-serif font-semibold text-amber-950">Specify Size & Flavor</h4>
                  
                  {/* Sizing choosing */}
                  {selectedProduct.sizes?.length > 0 && (
                    <div>
                      <label className="block text-xs font-semibold text-amber-900/60 mb-1">Occasion Size (Adjusts pricing)</label>
                      <select
                        value={selectedSize}
                        onChange={(e) => setSelectedSize(e.target.value)}
                        className="w-full bg-amber-50/30 border border-amber-200 py-2.5 px-3 rounded-xl text-xs sm:text-sm text-amber-950 font-medium focus:outline-none focus:ring-1 focus:ring-pink-300"
                      >
                        {selectedProduct.sizes.map((sz, idx) => (
                          <option key={sz} value={sz}>
                            {sz} {idx === 1 ? "(+$10)" : idx === 2 ? "(+$20)" : ""}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Flavor choosing */}
                  {selectedProduct.flavors?.length > 0 && (
                    <div>
                      <label className="block text-xs font-semibold text-amber-900/60 mb-1">Standard Cake Sponge Flavor</label>
                      <select
                        value={selectedFlavor}
                        onChange={(e) => setSelectedFlavor(e.target.value)}
                        className="w-full bg-amber-50/30 border border-amber-200 py-2.5 px-3 rounded-xl text-xs sm:text-sm text-amber-950 font-medium focus:outline-none focus:ring-1 focus:ring-pink-300"
                      >
                        {selectedProduct.flavors.map((fl) => (
                          <option key={fl} value={fl}>{fl}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {isAdded && (
                    <div className="p-2.5 bg-green-50 border border-green-200 rounded-xl text-center text-green-800 text-xs font-bold animate-pulse">
                      🎉 Added to your Cart successfully!
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAddToCart(selectedProduct)}
                      className="flex-1 py-3 bg-pink-600 hover:bg-pink-700 text-white font-bold text-xs sm:text-sm rounded-xl transition-all cursor-pointer shadow-sm"
                    >
                      Add Standard Cake to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(selectedProduct.id)}
                      className="p-3 border border-pink-200 bg-pink-50 hover:bg-pink-100 text-pink-600 rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0"
                      title={user?.wishlist?.includes(selectedProduct.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                    >
                      <Heart
                        size={18}
                        className={user?.wishlist?.includes(selectedProduct.id) ? "fill-pink-600 text-pink-600" : "text-pink-600"}
                      />
                    </button>
                  </div>
                </div>

                {/* Reviews Section */}
                <div className="space-y-4">
                  <h4 className="font-serif font-semibold text-amber-950 flex items-center gap-1.5 border-b border-amber-100 pb-2">
                    <MessageSquare size={16} /> Product Reviews ({selectedProduct.reviews.filter(r => r.approved).length})
                  </h4>

                  {/* Detailed Star Ratings Breakdown (High Fidelity Rating Progress Bars) */}
                  {(() => {
                    const approvedReviews = selectedProduct.reviews.filter((r) => r.approved);
                    const totalReviewsCount = approvedReviews.length;
                    const ratingCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
                    approvedReviews.forEach((r) => {
                      const star = Math.round(r.rating);
                      if (star >= 1 && star <= 5) {
                        ratingCounts[star as 5|4|3|2|1] += 1;
                      }
                    });

                    return (
                      <div className="bg-amber-100/30 border border-amber-200/50 rounded-2xl p-4 flex gap-4 items-center shadow-xs">
                        <div className="text-center space-y-1 shrink-0">
                          <span className="text-3xl font-serif font-black text-amber-950 leading-none block">
                            {selectedProduct.rating?.toFixed(1) || "5.0"}
                          </span>
                          <div className="flex justify-center text-yellow-500">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                size={11}
                                className={i < Math.round(selectedProduct.rating || 5) ? "fill-current text-yellow-500" : "text-amber-200"}
                              />
                            ))}
                          </div>
                          <span className="text-[10px] text-amber-900/60 block font-medium">
                            {totalReviewsCount} review(s)
                          </span>
                        </div>
                        
                        <div className="flex-1 space-y-1.5 border-l border-amber-200/60 pl-4">
                          {[5, 4, 3, 2, 1].map((stars) => {
                            const count = ratingCounts[stars as 5|4|3|2|1] || 0;
                            const percentage = totalReviewsCount > 0 ? (count / totalReviewsCount) * 100 : 0;
                            return (
                              <div key={stars} className="flex items-center gap-2 text-[10px] font-semibold text-amber-950">
                                <span className="w-3 font-mono text-amber-900/60">{stars}★</span>
                                <div className="flex-1 h-2 bg-amber-200/40 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-yellow-500 rounded-full transition-all duration-300"
                                    style={{ width: `${percentage}%` }}
                                  ></div>
                                </div>
                                <span className="w-6 text-right text-amber-900/50">{count}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Client Reviews List */}
                  <div className="max-h-48 overflow-y-auto space-y-3 pr-2">
                    {selectedProduct.reviews.filter((r) => r.approved).length === 0 ? (
                      <p className="text-xs text-amber-900/50 italic text-center py-4">Be the first to review this elegant baked delight!</p>
                    ) : (
                      selectedProduct.reviews
                        .filter((r) => r.approved)
                        .map((review) => (
                          <div key={review.id} className="bg-white p-3 border border-amber-100/60 rounded-xl text-xs space-y-1">
                            <div className="flex justify-between items-center">
                              <span className="font-semibold text-amber-950">{review.customerName}</span>
                              <div className="flex gap-0.5 text-yellow-500">
                                {Array.from({ length: Math.floor(review.rating) }).map((_, i) => (
                                  <Star key={i} size={10} className="fill-current" />
                                ))}
                              </div>
                            </div>
                            <p className="text-amber-900/80 leading-relaxed italic">"{review.text}"</p>
                          </div>
                        ))
                    )}
                  </div>

                  {/* Submit Review form for logged in */}
                  {user ? (
                    <form onSubmit={handleReviewSubmit} className="space-y-2 pt-2 border-t border-amber-100/50">
                      <span className="text-xs font-semibold text-amber-950">Add Your Feedback</span>
                      
                      {reviewError && <p className="text-[10px] text-red-600">{reviewError}</p>}
                      {reviewSuccess && <p className="text-[10px] text-green-600">{reviewSuccess}</p>}

                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-amber-900/60">Rating:</span>
                        <div className="flex gap-1 text-yellow-500">
                          {[1, 2, 3, 4, 5].map((stars) => (
                            <button
                              key={stars}
                              type="button"
                              onClick={() => setReviewRating(stars)}
                              className="focus:outline-none cursor-pointer"
                            >
                              <Star size={14} className={stars <= reviewRating ? "fill-current" : ""} />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          required
                          value={reviewText}
                          onChange={(e) => setReviewText(e.target.value)}
                          placeholder="Your lovely thoughts on this cake..."
                          className="flex-1 px-3 py-2 text-xs bg-white border border-amber-200 focus:border-pink-300 focus:outline-none focus:ring-1 focus:ring-pink-300 rounded-xl text-amber-950"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 bg-amber-950 hover:bg-amber-900 text-white rounded-xl text-xs font-semibold cursor-pointer shrink-0"
                        >
                          Send
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="p-3 bg-amber-100/30 text-center rounded-xl text-[11px] text-amber-900/60">
                      🔐 Sign in to post reviews and rate our cakes.
                    </div>
                  )}

                </div>

              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
