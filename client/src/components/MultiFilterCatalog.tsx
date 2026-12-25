import React from "react";
import { Search, Shield, Heart, RotateCcw } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export interface FilterState {
  category: string;
  isEggless: boolean;
  isSugarless: boolean;
  isExpress2Hour: boolean;
  recipient: string;
  occasion: string;
  maxPrice: number;
  searchQuery: string;
}

interface MultiFilterCatalogProps {
  categories: string[];
  filterState: FilterState;
  onFilterChange: (newFilters: Partial<FilterState>) => void;
  onResetFilters: () => void;
}

export const MultiFilterCatalog: React.FC<MultiFilterCatalogProps> = ({
  categories,
  filterState,
  onFilterChange,
  onResetFilters,
}) => {
  const { lang } = useLanguage();
  const isNl = lang === "nl";

  const getCategoryLabel = (cat: string) => {
    if (!isNl) return cat;
    if (cat === "All") return "Alle Taarten";
    if (cat.includes("Bento")) return "Bento Taarten";
    if (cat === "Celebration") return "Feesttaarten";
    if (cat === "Birthday") return "Verjaardagstaarten";
    if (cat === "Signature") return "Signature Taarten";
    if (cat.includes("Vegan")) return "Vegan & Glutenvrij";
    return cat;
  };

  const hasActiveFilter =
    filterState.category !== "All" ||
    filterState.isEggless ||
    filterState.isSugarless ||
    Boolean(filterState.searchQuery);

  return (
    <div className="bg-white border border-[#eadadd] rounded-full px-3.5 py-2 mb-6 shadow-[0_9px_28px_rgba(79,43,56,0.04)] flex flex-wrap md:flex-nowrap items-center gap-2">
      {/* Compact Search */}
      <div className="relative flex-1 min-w-[160px]">
        <Search className="w-3.5 h-3.5 text-[#786b6e] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder={isNl ? "Zoek smaken, taarten..." : "Search flavors, cakes..."}
          value={filterState.searchQuery}
          onChange={(e) => onFilterChange({ searchQuery: e.target.value })}
          className="w-full text-xs pl-8 pr-3 py-1.5 border border-[#eadadd] rounded-full focus:border-[#d99aaa] focus:ring-2 focus:ring-[#f5e4e6] focus:outline-none bg-[#fffdfc] text-[#30272b]"
        />
      </div>

      {/* Category 1-line Select */}
      <select
        value={filterState.category}
        onChange={(e) => onFilterChange({ category: e.target.value })}
        className="text-xs px-3.5 py-1.5 border border-[#eadadd] rounded-full focus:border-[#d99aaa] focus:ring-2 focus:ring-[#f5e4e6] focus:outline-none bg-[#fbf6f2] font-bold text-[#57313f] cursor-pointer"
        aria-label={isNl ? "Categorie" : "Category"}
      >
        {categories.map((cat) => (
          <option key={cat} value={cat}>
            {getCategoryLabel(cat)}
          </option>
        ))}
      </select>

      {/* Compact Dietary Pills */}
      <button
        type="button"
        onClick={() => onFilterChange({ isEggless: !filterState.isEggless })}
        className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all flex items-center gap-1 cursor-pointer shrink-0 ${
          filterState.isEggless
            ? "bg-[#57313f] text-white border-[#57313f]"
            : "bg-white text-[#786b6e] border-[#eadadd] hover:bg-[#57313f] hover:text-white hover:border-[#57313f]"
        }`}
      >
        <Shield className="w-3 h-3" /> {isNl ? "Eivrij" : "Eggless"}
      </button>

      <button
        type="button"
        onClick={() => onFilterChange({ isSugarless: !filterState.isSugarless })}
        className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all flex items-center gap-1 cursor-pointer shrink-0 ${
          filterState.isSugarless
            ? "bg-[#85465b] text-white border-[#85465b]"
            : "bg-white text-[#786b6e] border-[#eadadd] hover:bg-[#85465b] hover:text-white hover:border-[#85465b]"
        }`}
      >
        <Heart className="w-3 h-3" /> {isNl ? "Suikervrij" : "Sugar-Free"}
      </button>

      {hasActiveFilter && (
        <button
          type="button"
          onClick={onResetFilters}
          className="px-3 py-1.5 text-xs font-bold text-[#57313f] bg-[#f5e4e6] hover:bg-[#eadadd] rounded-full flex items-center gap-1 transition cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3 h-3" /> {isNl ? "Reset" : "Reset"}
        </button>
      )}
    </div>
  );
};
