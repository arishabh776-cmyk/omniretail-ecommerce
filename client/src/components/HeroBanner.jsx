import React from 'react';
import { ArrowRight, ShieldCheck, Zap, Truck, Package, Clock, Sparkles } from 'lucide-react';

export default function HeroBanner({ onSelectCategory, onOpenTracker }) {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl my-6 shadow-2xl border border-indigo-500/20">
      {/* Background Glows */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-1/3 -mb-20 w-80 h-80 rounded-full bg-violet-600/10 blur-3xl pointer-events-none"></div>

      <div className="relative max-w-7xl mx-auto px-6 sm:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left Column: Copy & CTAs */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold px-3 py-1.5 rounded-full">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-spin" />
            <span>Next-Gen Omnichannel Retail & Fulfillment Platform</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight">
            Curated Goods, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-violet-300 to-amber-200">
              Full Backend Tracking.
            </span>
          </h1>

          <p className="text-slate-300 text-base sm:text-lg max-w-xl font-normal leading-relaxed">
            Shop across 6 distinct categories with instant inventory verification, transparent stock meters, real-time shipment status updates, and complete retailer audit logs.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => onSelectCategory('all')}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-6 py-3.5 rounded-xl shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all cursor-pointer hover:translate-x-0.5"
            >
              <span>Explore All Categories</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenTracker}
              className="bg-white/10 hover:bg-white/15 text-white font-semibold px-6 py-3.5 rounded-xl border border-white/20 flex items-center gap-2 transition-all cursor-pointer backdrop-blur-xs"
            >
              <Truck className="w-4 h-4 text-indigo-300" />
              <span>Track Live Order</span>
            </button>
          </div>

          {/* Quick trust metrics */}
          <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/10 max-w-lg">
            <div>
              <div className="text-2xl font-bold text-white">100%</div>
              <div className="text-xs text-slate-400">Inventory Sync</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white">&lt; 24h</div>
              <div className="text-xs text-slate-400">Fulfillment Time</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white">Milestone</div>
              <div className="text-xs text-slate-400">Live GPS Events</div>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Quick Cards */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-3 sm:gap-4">
          <div 
            onClick={() => onSelectCategory('electronics')}
            className="group relative bg-white/5 hover:bg-white/10 border border-white/10 hover:border-indigo-400/40 p-4 rounded-2xl cursor-pointer transition-all hover:-translate-y-1 backdrop-blur-xs"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-300 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-white font-bold text-sm">Tech & Gadgets</h3>
            <p className="text-slate-400 text-xs mt-1">Noise Cancelling, Laptops, Smartwatches</p>
            <div className="mt-3 text-[11px] text-indigo-300 font-semibold flex items-center gap-1 group-hover:text-indigo-200">
              Browse Tech &rarr;
            </div>
          </div>

          <div 
            onClick={() => onSelectCategory('fashion')}
            className="group relative bg-white/5 hover:bg-white/10 border border-white/10 hover:border-indigo-400/40 p-4 rounded-2xl cursor-pointer transition-all hover:-translate-y-1 backdrop-blur-xs"
          >
            <div className="w-10 h-10 rounded-xl bg-violet-500/20 text-violet-300 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-white font-bold text-sm">Fashion & Style</h3>
            <p className="text-slate-400 text-xs mt-1">Italian Leather, Runners, Designer</p>
            <div className="mt-3 text-[11px] text-violet-300 font-semibold flex items-center gap-1 group-hover:text-violet-200">
              Browse Fashion &rarr;
            </div>
          </div>

          <div 
            onClick={() => onSelectCategory('home-living')}
            className="group relative bg-white/5 hover:bg-white/10 border border-white/10 hover:border-indigo-400/40 p-4 rounded-2xl cursor-pointer transition-all hover:-translate-y-1 backdrop-blur-xs"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Package className="w-5 h-5" />
            </div>
            <h3 className="text-white font-bold text-sm">Home & Living</h3>
            <p className="text-slate-400 text-xs mt-1">Espresso Machines, Ergonomic Chairs</p>
            <div className="mt-3 text-[11px] text-emerald-300 font-semibold flex items-center gap-1 group-hover:text-emerald-200">
              Browse Home &rarr;
            </div>
          </div>

          <div 
            onClick={() => onSelectCategory('beauty')}
            className="group relative bg-white/5 hover:bg-white/10 border border-white/10 hover:border-indigo-400/40 p-4 rounded-2xl cursor-pointer transition-all hover:-translate-y-1 backdrop-blur-xs"
          >
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-300 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-white font-bold text-sm">Beauty & Fragrance</h3>
            <p className="text-slate-400 text-xs mt-1">Organic Serums, Niche Perfumes</p>
            <div className="mt-3 text-[11px] text-rose-300 font-semibold flex items-center gap-1 group-hover:text-rose-200">
              Browse Beauty &rarr;
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
