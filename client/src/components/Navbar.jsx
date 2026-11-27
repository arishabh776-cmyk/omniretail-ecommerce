import React from 'react';
import { 
  ShoppingBag, 
  Search, 
  Heart, 
  Truck, 
  Store, 
  ShieldCheck, 
  Lock, 
  LogOut, 
  User, 
  X,
  Sparkles
} from 'lucide-react';

export default function Navbar({
  categories = [],
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  cartCount = 0,
  cartTotal = 0,
  onOpenCart,
  wishlistCount = 0,
  onOpenWishlist,
  activeView,
  onToggleView,
  onOpenTracker,
  adminUser,
  onOpenAdminLogin,
  onAdminLogout
}) {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      
      {/* Top Notification Announcement Bar */}
      <div className="bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-950 text-white text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          
          <div className="flex items-center gap-2">
            <span className="bg-indigo-500/30 text-indigo-300 text-[10px] font-black px-2 py-0.5 rounded-md border border-indigo-400/30 uppercase tracking-widest">
              OFFICIAL STORE
            </span>
            <span className="text-slate-300 font-medium">
              Free Express Logistics on orders $150+ • Use promo <strong className="text-amber-300">WELCOME20</strong> for 20% off
            </span>
          </div>

          <div className="flex items-center gap-4 text-slate-300 text-xs">
            <button 
              onClick={onOpenTracker}
              className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer font-semibold"
            >
              <Truck className="w-3.5 h-3.5 text-indigo-400" />
              <span>Track Any Shipment</span>
            </button>
            <span className="text-slate-700">|</span>

            {/* Admin Login Status Control */}
            {adminUser ? (
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-bold bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  <span>Admin: {adminUser.name?.split(' ')[0] || 'Active'}</span>
                </span>
                <button
                  onClick={onAdminLogout}
                  className="text-slate-400 hover:text-rose-300 transition-colors cursor-pointer flex items-center gap-0.5 text-[11px]"
                  title="Sign out of Admin Session"
                >
                  <LogOut className="w-3 h-3" />
                  <span>Exit</span>
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAdminLogin}
                className="flex items-center gap-1 hover:text-indigo-300 transition-colors cursor-pointer text-xs font-semibold"
                title="Admin Login for Tracking Control"
              >
                <Lock className="w-3 h-3 text-indigo-400" />
                <span>Admin Login</span>
              </button>
            )}
          </div>

        </div>
      </div>

      {/* Main Brand & Actions Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex items-center justify-between gap-4">
          
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div 
              onClick={() => onToggleView('shop')}
              className="flex items-center gap-2.5 cursor-pointer group"
            >
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xl font-black tracking-tight text-slate-900 flex items-center">
                  Omni<span className="text-indigo-600">Retail</span>
                </span>
                <span className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                  Commerce & Logistics
                </span>
              </div>
            </div>

            {/* Navigation Mode Pill (Storefront vs Admin Portal) */}
            <div className="hidden md:flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200/80 ml-3">
              <button
                onClick={() => onToggleView('shop')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeView === 'shop'
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                Storefront
              </button>

              <button
                onClick={() => {
                  if (adminUser) {
                    onToggleView('retailer');
                  } else {
                    onOpenAdminLogin();
                  }
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeView === 'retailer'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {adminUser ? <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" /> : <Lock className="w-3.5 h-3.5 text-slate-400" />}
                <span>Admin & Logistics</span>
              </button>
            </div>
          </div>

          {/* Search Box */}
          <div className="flex-1 max-w-xl mx-2">
            <div className="relative flex items-center">
              <div className="absolute left-3.5 pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search across all categories, items, SKU, or brands..."
                className="w-full bg-slate-100/90 hover:bg-slate-100 focus:bg-white text-slate-900 pl-10 pr-10 py-2.5 rounded-2xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-xs sm:text-sm outline-none transition-all placeholder:text-slate-400 font-medium"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-3 text-slate-400 hover:text-slate-600 cursor-pointer p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Action Icons */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Quick Track Shipment Button */}
            <button
              onClick={onOpenTracker}
              className="hidden lg:flex items-center gap-2 px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:text-indigo-600 hover:bg-slate-50 rounded-2xl border border-slate-200 transition-all cursor-pointer"
            >
              <Truck className="w-4 h-4 text-indigo-600" />
              <span>Track Order</span>
            </button>

            {/* Wishlist */}
            <button
              onClick={onOpenWishlist}
              className="relative p-2.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-2xl border border-slate-200 transition-all cursor-pointer"
              title="Saved Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart Button */}
            <button
              onClick={onOpenCart}
              className="flex items-center gap-2.5 bg-slate-900 hover:bg-indigo-600 text-white px-4 py-2.5 rounded-2xl transition-all shadow-sm cursor-pointer group"
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4 text-indigo-300 group-hover:text-white transition-colors" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2.5 bg-amber-400 text-slate-900 text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline text-xs font-bold font-mono">
                ${cartTotal.toFixed(2)}
              </span>
            </button>

          </div>

        </div>
      </div>

      {/* Category Pills Bar (when in Storefront view) */}
      {activeView === 'shop' && (
        <div className="border-t border-slate-100 bg-slate-50/80 py-2.5 overflow-x-auto scrollbar-none">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2">
            
            <button
              onClick={() => onSelectCategory('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-200/70 border border-slate-200'
              }`}
            >
              ✨ All Categories
            </button>

            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.slug || selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => onSelectCategory(cat.slug)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-white text-slate-700 hover:bg-slate-200/70 border border-slate-200'
                  }`}
                >
                  <span>{cat.name}</span>
                  {cat.product_count !== undefined && (
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold font-mono ${
                      isSelected ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {cat.product_count}
                    </span>
                  )}
                </button>
              );
            })}

          </div>
        </div>
      )}

    </header>
  );
}
