import React, { useState } from 'react';
import { 
  ShoppingBag, 
  Star, 
  Heart, 
  Eye, 
  AlertCircle, 
  CheckCircle2, 
  Zap, 
  ShieldCheck,
  Package
} from 'lucide-react';

// Fallback high-res image placeholders in case of network issues
const FALLBACK_IMAGES = {
  'cat-electronics': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
  'cat-fashion': 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&auto=format&fit=crop&q=80',
  'cat-home': 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=800&auto=format&fit=crop&q=80',
  'cat-beauty': 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&auto=format&fit=crop&q=80',
  'cat-sports': 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80',
  'cat-groceries': 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=800&auto=format&fit=crop&q=80'
};

export default function ProductCard({
  product,
  onAddToCart,
  onQuickView,
  isWishlisted,
  onToggleWishlist
}) {
  const [imgSrc, setImgSrc] = useState(product.image_url);
  const [isHovered, setIsHovered] = useState(false);

  const discountPercent = product.original_price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0;

  const savingsAmount = product.original_price
    ? (product.original_price - product.price).toFixed(2)
    : null;

  const isLowStock = product.stock_quantity <= product.low_stock_threshold && product.stock_quantity > 0;
  const isOutOfStock = product.stock_quantity <= 0;

  const handleImageError = () => {
    setImgSrc(FALLBACK_IMAGES[product.category_id] || FALLBACK_IMAGES['cat-electronics']);
  };

  return (
    <div 
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group bg-white rounded-3xl border border-slate-200/80 hover:border-indigo-400/60 shadow-xs hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-300 flex flex-col overflow-hidden relative"
    >
      
      {/* Product Image Frame */}
      <div className="relative aspect-square w-full overflow-hidden bg-slate-50 cursor-pointer" onClick={() => onQuickView(product)}>
        <img
          src={imgSrc}
          alt={product.name}
          onError={handleImageError}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          loading="lazy"
        />

        {/* Top Badges (Discount & Status) */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10 pointer-events-none">
          {discountPercent > 0 && (
            <span className="bg-rose-600 text-white text-[11px] font-black px-2.5 py-0.5 rounded-lg shadow-md uppercase tracking-wider">
              {discountPercent}% OFF
            </span>
          )}
          {product.featured === 1 && (
            <span className="bg-slate-900/90 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs">
              ★ Featured
            </span>
          )}
        </div>

        {/* Top Right Actions (Wishlist & Quick View) */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product.id);
            }}
            className={`p-2.5 rounded-2xl backdrop-blur-md transition-all cursor-pointer shadow-md ${
              isWishlisted
                ? 'bg-rose-500 text-white'
                : 'bg-white/90 text-slate-700 hover:text-rose-600 hover:bg-white'
            }`}
            title={isWishlisted ? 'Saved in wishlist' : 'Add to wishlist'}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-white' : ''}`} />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
            className="p-2.5 rounded-2xl bg-white/90 backdrop-blur-md text-slate-700 hover:text-indigo-600 hover:bg-white transition-all cursor-pointer shadow-md opacity-0 group-hover:opacity-100"
            title="Inspect Specs & Tracking History"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {/* Inventory Indicator Overlay */}
        <div className="absolute bottom-3 left-3 right-3 pointer-events-none">
          {isOutOfStock ? (
            <div className="bg-slate-900/95 backdrop-blur-md text-rose-300 text-[11px] font-bold px-3 py-1.5 rounded-xl flex items-center justify-between shadow-lg border border-rose-500/30">
              <span className="flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                Out of Stock
              </span>
              <span className="text-[10px] text-slate-400">Restocking</span>
            </div>
          ) : isLowStock ? (
            <div className="bg-amber-950/95 backdrop-blur-md text-amber-200 text-[11px] font-bold px-3 py-1.5 rounded-xl flex items-center justify-between shadow-lg border border-amber-500/30">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
                Only {product.stock_quantity} units left!
              </span>
              <span className="text-[10px] text-amber-300 font-mono">Fast Mover</span>
            </div>
          ) : (
            <div className="bg-slate-900/80 backdrop-blur-md text-emerald-300 text-[10px] font-medium px-2.5 py-1 rounded-xl inline-flex items-center gap-1.5 border border-white/10">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span>In Stock: <strong>{product.stock_quantity} units</strong></span>
            </div>
          )}
        </div>
      </div>

      {/* Product Content & Pricing */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        
        <div>
          {/* Category & SKU */}
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
              {product.category_name || 'Category'}
            </span>
            <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md font-semibold">
              {product.sku}
            </span>
          </div>

          {/* Product Name */}
          <h3 
            onClick={() => onQuickView(product)}
            className="font-bold text-slate-900 text-sm hover:text-indigo-600 cursor-pointer transition-colors leading-snug line-clamp-2 mt-1"
          >
            {product.name}
          </h3>

          {/* Rating Stars & Count */}
          <div className="flex items-center gap-1.5 mt-2">
            <div className="flex items-center text-amber-400">
              <Star className="w-3.5 h-3.5 fill-amber-400" />
            </div>
            <span className="text-xs font-bold text-slate-900">{product.rating.toFixed(1)}</span>
            <span className="text-xs text-slate-400">({product.reviews_count} reviews)</span>
          </div>
        </div>

        {/* Pricing & Add to Cart Area */}
        <div className="pt-3 border-t border-slate-100 flex items-end justify-between gap-2">
          
          {/* Prominent Price Display */}
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-slate-900 tracking-tight font-mono">
                ${product.price.toFixed(2)}
              </span>
              {product.original_price && (
                <span className="text-xs text-slate-400 line-through font-mono">
                  ${product.original_price.toFixed(2)}
                </span>
              )}
            </div>

            {savingsAmount && (
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md inline-block mt-0.5">
                Save ${savingsAmount}
              </span>
            )}
          </div>

          {/* Action Button */}
          <button
            onClick={() => onAddToCart(product)}
            disabled={isOutOfStock}
            className={`px-4 py-2.5 rounded-2xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-sm ${
              isOutOfStock
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white hover:scale-[1.03] active:scale-95 shadow-indigo-600/20'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{isOutOfStock ? 'Sold Out' : 'Add to Cart'}</span>
          </button>

        </div>

      </div>

    </div>
  );
}
