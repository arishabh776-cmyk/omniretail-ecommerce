import React from 'react';
import { X, Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';

export default function WishlistDrawer({
  isOpen,
  onClose,
  wishlistIds = [],
  products = [],
  onAddToCart,
  onRemoveFromWishlist
}) {
  if (!isOpen) return null;

  const wishlistedProducts = products.filter(p => wishlistIds.includes(p.id));

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col border-l border-slate-200">
          
          {/* Header */}
          <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center font-bold">
                <Heart className="w-5 h-5 fill-rose-500" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Your Saved Wishlist</h2>
                <span className="text-xs text-slate-500">{wishlistedProducts.length} item{wishlistedProducts.length !== 1 ? 's' : ''} saved</span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {wishlistedProducts.length === 0 ? (
              <div className="text-center py-16 space-y-3">
                <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-300 flex items-center justify-center mx-auto">
                  <Heart className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-slate-800">Your wishlist is empty</h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  Click the heart icon on any product to save it for later.
                </p>
              </div>
            ) : (
              wishlistedProducts.map((prod) => (
                <div
                  key={prod.id}
                  className="flex gap-4 p-3 bg-slate-50 rounded-2xl border border-slate-200 hover:border-slate-300 transition-colors"
                >
                  <img
                    src={prod.image_url}
                    alt={prod.name}
                    className="w-20 h-20 rounded-xl object-cover bg-white shrink-0 border border-slate-200"
                  />
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-1">
                        <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{prod.name}</h4>
                        <button
                          onClick={() => onRemoveFromWishlist(prod.id)}
                          className="text-slate-400 hover:text-rose-500 cursor-pointer p-0.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-[10px] text-indigo-600 font-semibold">{prod.category_name}</span>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-xs font-black text-slate-900">${prod.price.toFixed(2)}</span>
                      <button
                        onClick={() => {
                          onAddToCart(prod);
                          onRemoveFromWishlist(prod.id);
                        }}
                        disabled={prod.stock_quantity <= 0}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold rounded-xl flex items-center gap-1 cursor-pointer disabled:opacity-40"
                      >
                        <ShoppingBag className="w-3 h-3" />
                        <span>Move to Cart</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
