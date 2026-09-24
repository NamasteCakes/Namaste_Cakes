import React from "react";
import { Filter, Zap, Heart, Shield, Search, RotateCcw } from "lucide-react";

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
  const recipients = ["All", "For Him", "For Her", "For Kids", "For Parents"];
  const occasions = ["All", "Birthday", "Wedding", "Anniversary", "Father's Day", "Teej", "Dashain", "Christmas"];

  const activeCount =
    (filterState.category !== "All" ? 1 : 0) +
    (filterState.isEggless ? 1 : 0) +
    (filterState.isSugarless ? 1 : 0) +
    (filterState.isExpress2Hour ? 1 : 0) +
    (filterState.recipient !== "All" ? 1 : 0) +
    (filterState.occasion !== "All" ? 1 : 0) +
    (filterState.searchQuery ? 1 : 0);

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 mb-8 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-amber-600" />
          <h3 className="font-bold text-gray-900 text-base sm:text-lg">
            Smart Multi-Facet Catalog Filters
          </h3>
          {activeCount > 0 && (
            <span className="bg-amber-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {activeCount} Active
            </span>
          )}
        </div>

        {/* Search Bar */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search flavors, cakes..."
              value={filterState.searchQuery}
              onChange={(e) => onFilterChange({ searchQuery: e.target.value })}
              className="w-full text-xs pl-9 pr-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>
          {activeCount > 0 && (
            <button
              onClick={onResetFilters}
              className="px-3 py-2 text-xs font-semibold text-gray-600 hover:text-amber-800 bg-gray-100 hover:bg-amber-100 rounded-xl flex items-center gap-1 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          )}
        </div>
      </div>

      {/* Toggles & Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
        {/* Quick Dietary Toggles */}
        <div>
          <label className="text-xs font-bold text-gray-700 block mb-2">
            🌱 Dietary Restrictions
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onFilterChange({ isEggless: !filterState.isEggless })}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                filterState.isEggless
                  ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                  : "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
              }`}
            >
              <Shield className="w-3.5 h-3.5" /> Eggless
            </button>
            <button
              onClick={() => onFilterChange({ isSugarless: !filterState.isSugarless })}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                filterState.isSugarless
                  ? "bg-purple-600 text-white border-purple-600 shadow-sm"
                  : "bg-purple-50 text-purple-800 border-purple-200 hover:bg-purple-100"
              }`}
            >
              <Heart className="w-3.5 h-3.5" /> Sugar-Free
            </button>
          </div>
        </div>

        {/* Express Delivery Badge */}
        <div>
          <label className="text-xs font-bold text-gray-700 block mb-2">
            ⚡ Delivery Speed
          </label>
          <button
            onClick={() => onFilterChange({ isExpress2Hour: !filterState.isExpress2Hour })}
            className={`w-full px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center justify-center gap-1.5 ${
              filterState.isExpress2Hour
                ? "bg-amber-500 text-white border-amber-500 shadow-sm"
                : "bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100"
            }`}
          >
            <Zap className="w-3.5 h-3.5 fill-amber-300" /> 2-Hour Express Delivery
          </button>
        </div>

        {/* Recipient Filter */}
        <div>
          <label className="text-xs font-bold text-gray-700 block mb-2">
            🎁 Gift For
          </label>
          <select
            value={filterState.recipient}
            onChange={(e) => onFilterChange({ recipient: e.target.value })}
            className="w-full text-xs px-3 py-1.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none bg-white font-medium"
          >
            {recipients.map((r) => (
              <option key={r} value={r}>
                {r === "All" ? "Everyone / All Recipients" : r}
              </option>
            ))}
          </select>
        </div>

        {/* Occasion Filter */}
        <div>
          <label className="text-xs font-bold text-gray-700 block mb-2">
            🥳 Occasion & Event
          </label>
          <select
            value={filterState.occasion}
            onChange={(e) => onFilterChange({ occasion: e.target.value })}
            className="w-full text-xs px-3 py-1.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none bg-white font-medium"
          >
            {occasions.map((o) => (
              <option key={o} value={o}>
                {o === "All" ? "All Celebrations" : o}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
