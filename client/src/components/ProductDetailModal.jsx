import React, { useState } from 'react';
import { 
  X, 
  Star, 
  ShoppingBag, 
  Heart, 
  Truck, 
  ShieldCheck, 
  RotateCcw, 
  CheckCircle2, 
  AlertCircle,
  Plus,
  Minus,
  Layers,
  History
} from 'lucide-react';

export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  isWishlisted,
  onToggleWishlist
}) {
  const [selectedImage, setSelectedImage] = useState(product?.image_url);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('specs'); // 'specs' or 'tracking'

  if (!product) return null;

  const gallery = Array.isArray(product.gallery) && product.gallery.length > 0
    ? product.gallery
    : [product.image_url];

  const discountPercent = product.original_price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0;

  const isLowStock = product.stock_quantity <= product.low_stock_threshold && product.stock_quantity > 0;
  const isOutOfStock = product.stock_quantity <= 0;

  const handleQuantityChange = (delta) => {
    setQuantity(prev => {
      const next = prev + delta;
      if (next < 1) return 1;
      if (next > product.stock_quantity) return product.stock_quantity;
      return next;
    });
  };

  const handleAdd = () => {
    onAddToCart(product, quantity);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="relative bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 sm:p-8">
          
          {/* Left Column: Image Gallery */}
          <div className="space-y-4">
            <div className="aspect-square rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 relative">
              <img
                src={selectedImage || product.image_url}
                alt={product.name}
                className="w-full h-full object-cover transition-all duration-300"
              />
              {discountPercent > 0 && (
                <span className="absolute top-3 left-3 bg-rose-500 text-white text-xs font-black px-2.5 py-1 rounded-lg uppercase tracking-wider">
                  {discountPercent}% OFF
                </span>
              )}
            </div>

            {/* Gallery Thumbnails */}
            {gallery.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-2">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(imgUrl)}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                      (selectedImage || product.image_url) === imgUrl
                        ? 'border-indigo-600 ring-2 ring-indigo-500/20'
                        : 'border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <img src={imgUrl} alt={`thumbnail-${idx}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Warehouse Stock Meter Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-indigo-600" />
                  Warehouse Inventory Status
                </span>
                <span className="font-mono text-slate-500 text-[11px]">SKU: {product.sku}</span>
              </div>

              {isOutOfStock ? (
                <div className="text-xs font-bold text-rose-600 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" />
                  Out of Stock - Restocking in progress
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className={isLowStock ? 'text-amber-700 font-bold' : 'text-emerald-700 font-semibold'}>
                      {isLowStock ? `⚠️ Critical Low Stock: Only ${product.stock_quantity} left` : `Available Units: ${product.stock_quantity}`}
                    </span>
                    <span className="text-[11px] text-slate-500 font-medium">
                      Threshold: {product.low_stock_threshold}
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isLowStock ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(10, (product.stock_quantity / 50) * 100))}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Details & Order Controls */}
          <div className="flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              
              {/* Category & Ratings */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md">
                  {product.category_name || 'Category'}
                </span>
                <div className="flex items-center gap-1.5 text-xs">
                  <div className="flex items-center text-amber-400">
                    <Star className="w-4 h-4 fill-amber-400" />
                  </div>
                  <span className="font-bold text-slate-800">{product.rating.toFixed(1)}</span>
                  <span className="text-slate-400">({product.reviews_count} verified reviews)</span>
                </div>
              </div>

              {/* Title */}
              <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-snug">
                {product.name}
              </h2>

              {/* Seller */}
              <p className="text-xs text-slate-500">
                Dispatched & Sold by <span className="font-semibold text-slate-800">{product.seller_name || 'Apex Store'}</span>
              </p>

              {/* Price */}
              <div className="flex items-baseline gap-3 pt-2">
                <span className="text-3xl font-black text-slate-900">
                  ${product.price.toFixed(2)}
                </span>
                {product.original_price && (
                  <span className="text-base text-slate-400 line-through">
                    ${product.original_price.toFixed(2)}
                  </span>
                )}
                {discountPercent > 0 && (
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                    Save ${(product.original_price - product.price).toFixed(2)}
                  </span>
                )}
              </div>

              {/* Description */}
              <p className="text-sm text-slate-600 leading-relaxed">
                {product.description}
              </p>

              {/* Tabs: Specifications & Tracking Info */}
              <div className="pt-2">
                <div className="flex border-b border-slate-200">
                  <button
                    onClick={() => setActiveTab('specs')}
                    className={`py-2 px-3 text-xs font-semibold cursor-pointer border-b-2 transition-all ${
                      activeTab === 'specs'
                        ? 'border-indigo-600 text-indigo-600'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Item Specifications
                  </button>
                  <button
                    onClick={() => setActiveTab('tracking')}
                    className={`py-2 px-3 text-xs font-semibold cursor-pointer border-b-2 transition-all flex items-center gap-1 ${
                      activeTab === 'tracking'
                        ? 'border-indigo-600 text-indigo-600'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <History className="w-3.5 h-3.5" />
                    Audit & Tracking Log
                  </button>
                </div>

                <div className="py-3 text-xs">
                  {activeTab === 'specs' ? (
                    product.specifications && Object.keys(product.specifications).length > 0 ? (
                      <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl">
                        {Object.entries(product.specifications).map(([key, val]) => (
                          <div key={key} className="space-y-0.5">
                            <span className="text-slate-400 text-[11px] block">{key}</span>
                            <span className="font-semibold text-slate-800">{val}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-400 italic">No additional technical specifications provided.</p>
                    )
                  ) : (
                    <div className="bg-slate-50 p-3 rounded-xl space-y-2">
                      <p className="text-[11px] text-slate-500 font-medium">
                        Real-time backend tracking logs every inventory movement when customer orders are placed or restocked.
                      </p>
                      {product.stock_history && product.stock_history.length > 0 ? (
                        <div className="space-y-1.5">
                          {product.stock_history.map((log) => (
                            <div key={log.id} className="flex items-center justify-between text-[11px] border-b border-slate-200/60 pb-1">
                              <span className="text-slate-600 font-mono">{log.change_type}</span>
                              <span className={log.quantity_change > 0 ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold'}>
                                {log.quantity_change > 0 ? `+${log.quantity_change}` : log.quantity_change} units
                              </span>
                              <span className="text-slate-400">{log.timestamp.slice(0, 16)}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[11px] text-slate-400">Inventory movement will be recorded on the next purchase or restock.</p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-slate-600 text-[11px]">
                <div className="flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-indigo-500" />
                  <span>Express Logistics</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>Verified Authentic</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <RotateCcw className="w-4 h-4 text-violet-500" />
                  <span>30-Day Returns</span>
                </div>
              </div>
            </div>

            {/* Bottom Controls: Quantity + Add to Cart */}
            <div className="space-y-3 pt-4 border-t border-slate-200">
              <div className="flex items-center gap-4">
                <span className="text-xs font-bold text-slate-700">Quantity:</span>
                <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50">
                  <button
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1 || isOutOfStock}
                    className="p-2 text-slate-600 hover:text-indigo-600 disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-bold text-slate-900 font-mono">
                    {quantity}
                  </span>
                  <button
                    onClick={() => handleQuantityChange(1)}
                    disabled={quantity >= product.stock_quantity || isOutOfStock}
                    className="p-2 text-slate-600 hover:text-indigo-600 disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  onClick={() => onToggleWishlist(product.id)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer ${
                    isWishlisted
                      ? 'border-rose-300 bg-rose-50 text-rose-500'
                      : 'border-slate-200 text-slate-600 hover:text-rose-500 hover:bg-slate-50'
                  }`}
                  title={isWishlisted ? 'Saved in wishlist' : 'Save to wishlist'}
                >
                  <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-rose-500' : ''}`} />
                </button>
              </div>

              <button
                onClick={handleAdd}
                disabled={isOutOfStock}
                className={`w-full py-3.5 px-6 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer ${
                  isOutOfStock
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/30 hover:scale-[1.01]'
                }`}
              >
                <ShoppingBag className="w-5 h-5" />
                <span>{isOutOfStock ? 'Currently Out of Stock' : `Add ${quantity} Item${quantity > 1 ? 's' : ''} to Cart • $${(product.price * quantity).toFixed(2)}`}</span>
              </button>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
