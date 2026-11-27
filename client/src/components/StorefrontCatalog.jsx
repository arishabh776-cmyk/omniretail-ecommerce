import React from 'react';
import { 
  Filter, 
  SlidersHorizontal, 
  Check, 
  X, 
  ArrowUpDown, 
  Sparkles, 
  Layers, 
  ArrowRight,
  RotateCcw,
  Tag,
  Search
} from 'lucide-react';
import ProductCard from './ProductCard';

export default function StorefrontCatalog({
  products = [],
  categories = [],
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onClearSearch,
  sortBy,
  onSortChange,
  inStockOnly,
  onToggleInStockOnly,
  minPrice,
  maxPrice,
  pricePreset,
  onSetPriceRange,
  onResetAllFilters,
  onAddToCart,
  onQuickView,
  wishlistIds = [],
  onToggleWishlist
}) {
  const activeCategoryObj = categories.find(c => c.slug === selectedCategory || c.id === selectedCategory);
  const categoryTitle = selectedCategory === 'all' 
    ? 'All Curated Collections' 
    : (activeCategoryObj?.name || 'Department Items');

  const PRICE_PRESETS = [
    { id: 'all', label: 'All Prices', min: '', max: '' },
    { id: 'under-50', label: 'Under $50', min: '', max: '50' },
    { id: '50-150', label: '$50 to $150', min: '50', max: '150' },
    { id: '150-500', label: '$150 to $500', min: '150', max: '500' },
    { id: '500-above', label: '$500 & Above', min: '500', max: '' }
  ];

  const hasActiveFilters = selectedCategory !== 'all' || 
    Boolean(searchQuery) || 
    Boolean(inStockOnly) || 
    pricePreset !== 'all' || 
    Boolean(minPrice) || 
    Boolean(maxPrice);

  return (
    <div className="space-y-8">
      
      {/* Visual Department Showcase (Shown on All Categories) */}
      {selectedCategory === 'all' && !searchQuery && categories.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <span>Browse Departments</span>
                <span className="text-xs text-indigo-600 bg-indigo-50 font-bold px-2 py-0.5 rounded-full font-mono">
                  12 items each
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Every department features 12+ verified items with real-time stock balances
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {categories.map((cat) => (
              <div
                key={cat.id}
                onClick={() => onSelectCategory(cat.slug)}
                className="group relative rounded-2xl overflow-hidden aspect-4/3 bg-slate-900 cursor-pointer shadow-xs hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-slate-200"
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover opacity-80 group-hover:opacity-95 group-hover:scale-110 transition-all duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/40 to-transparent p-3 flex flex-col justify-end">
                  <span className="text-white font-bold text-xs leading-snug line-clamp-1">{cat.name}</span>
                  <span className="text-[10px] text-indigo-300 font-bold font-mono mt-0.5">
                    {cat.product_count !== undefined ? `${cat.product_count} items` : '12 items'} &rarr;
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Filter & Heading Toolbar */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
        
        {/* Top line: Heading + Showing Count + Sort Dropdown */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-md">
                Verified Inventory
              </span>
              <span className="text-xs text-slate-500 font-medium font-mono">
                Showing {products.length} product{products.length !== 1 ? 's' : ''}
              </span>
            </div>

            <h2 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
              {categoryTitle}
            </h2>
            {activeCategoryObj?.description && selectedCategory !== 'all' && (
              <p className="text-xs text-slate-500 mt-1 max-w-xl">
                {activeCategoryObj.description}
              </p>
            )}
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-2 bg-slate-50 px-3.5 py-2.5 rounded-2xl border border-slate-200 self-start md:self-auto">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-xs text-slate-500 font-medium">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="bg-transparent font-bold text-slate-800 text-xs outline-none cursor-pointer"
            >
              <option value="featured">Featured & Trending</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Customer Rated</option>
              <option value="newest">Newest Arrivals</option>
            </select>
          </div>
        </div>

        {/* Filter Controls Row: Price Presets + Custom Inputs + In Stock */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
          
          {/* Price Presets */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-slate-400 font-bold mr-1 text-[11px] uppercase tracking-wider flex items-center gap-1">
              <Tag className="w-3 h-3 text-indigo-500" />
              Price:
            </span>

            {PRICE_PRESETS.map((p) => {
              const isSelected = pricePreset === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => onSetPriceRange(p.min, p.max, p.id)}
                  className={`px-3 py-1.5 rounded-xl font-semibold transition-all cursor-pointer text-xs ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            {/* Custom Min / Max Inputs */}
            <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
              <span className="text-slate-400 font-semibold">$</span>
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => onSetPriceRange(e.target.value, maxPrice, 'custom')}
                className="w-12 bg-transparent outline-none font-bold text-slate-800 placeholder:text-slate-400 text-xs"
              />
              <span className="text-slate-300">-</span>
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => onSetPriceRange(minPrice, e.target.value, 'custom')}
                className="w-12 bg-transparent outline-none font-bold text-slate-800 placeholder:text-slate-400 text-xs"
              />
            </div>

            {/* In Stock Only Checkbox */}
            <label className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100 px-3 py-2 rounded-xl border border-slate-200 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => onToggleInStockOnly(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded-md border-slate-300 focus:ring-indigo-500"
              />
              <span className="font-semibold text-slate-700">In Stock</span>
            </label>
          </div>

        </div>

        {/* Active Filter Chips (Shown when any filter is active) */}
        {hasActiveFilters && (
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
            <span className="text-slate-400 font-semibold text-[11px] uppercase tracking-wider">Active:</span>

            {/* Category Chip */}
            {selectedCategory !== 'all' && (
              <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
                <span>Dept: {activeCategoryObj?.name || selectedCategory}</span>
                <button
                  onClick={() => onSelectCategory('all')}
                  className="hover:text-indigo-950 cursor-pointer p-0.5"
                  title="Remove department filter"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {/* Search Chip */}
            {searchQuery && (
              <span className="bg-amber-50 text-amber-900 border border-amber-200 px-2.5 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
                <span>Keyword: "{searchQuery}"</span>
                <button
                  onClick={onClearSearch}
                  className="hover:text-amber-950 cursor-pointer p-0.5"
                  title="Clear search query"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {/* Price Chip */}
            {(pricePreset !== 'all' || minPrice || maxPrice) && (
              <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
                <span>
                  Price: {minPrice ? `$${minPrice}` : '$0'} - {maxPrice ? `$${maxPrice}` : 'Any'}
                </span>
                <button
                  onClick={() => onSetPriceRange('', '', 'all')}
                  className="hover:text-emerald-950 cursor-pointer p-0.5"
                  title="Clear price filter"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {/* In Stock Chip */}
            {inStockOnly && (
              <span className="bg-slate-100 text-slate-800 border border-slate-200 px-2.5 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
                <span>In Stock Only</span>
                <button
                  onClick={() => onToggleInStockOnly(false)}
                  className="hover:text-slate-950 cursor-pointer p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {/* Reset All Button */}
            <button
              onClick={onResetAllFilters}
              className="text-xs text-rose-600 hover:text-rose-700 font-bold ml-2 underline cursor-pointer flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Clear All</span>
            </button>
          </div>
        )}

      </div>

      {/* Product Cards Grid or Helpful Empty State */}
      {products.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-16 text-center space-y-5 shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center mx-auto">
            <Layers className="w-8 h-8" />
          </div>

          <div>
            <h3 className="text-lg font-bold text-slate-900">No items match your filter criteria</h3>
            {searchQuery && selectedCategory !== 'all' ? (
              <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                No items found for "<strong className="text-slate-800">{searchQuery}</strong>" in <strong>{categoryTitle}</strong>. Try searching across all departments.
              </p>
            ) : (
              <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                Try widening your price range, clearing in-stock constraints, or exploring all departments.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {selectedCategory !== 'all' && (
              <button
                onClick={() => onSelectCategory(selectedCategory)}
                className="px-5 py-2.5 bg-indigo-600 text-white text-xs font-bold rounded-2xl cursor-pointer hover:bg-indigo-700 shadow-md shadow-indigo-600/20"
              >
                View all items in {categoryTitle}
              </button>
            )}

            {searchQuery && (
              <button
                onClick={onClearSearch}
                className="px-5 py-2.5 bg-slate-900 text-white text-xs font-bold rounded-2xl cursor-pointer hover:bg-slate-800 transition-colors"
              >
                Clear Search &quot;{searchQuery}&quot;
              </button>
            )}

            <button
              onClick={onResetAllFilters}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-2xl cursor-pointer transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
              onQuickView={onQuickView}
              isWishlisted={wishlistIds.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
            />
          ))}
        </div>
      )}

    </div>
  );
}
