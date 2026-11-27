import React from 'react';
import { ShoppingBag, Truck, ShieldCheck, Heart, Layers, ArrowUp } from 'lucide-react';

export default function Footer({ onSelectCategory, onOpenTracker, onToggleView }) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <span className="text-lg font-black tracking-tight text-white">
                Omni<span className="text-indigo-400">Retail</span> Hub
              </span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
              A comprehensive e-commerce platform built for retailing, multi-category purchasing, real-time inventory synchronization, and backend logistics lifecycle tracking.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-emerald-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>All backend tracking services operational</span>
            </div>
          </div>

          {/* Categories */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-xs uppercase tracking-wider">Top Categories</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => onSelectCategory('electronics')} className="hover:text-white transition-colors cursor-pointer">
                  Electronics & Tech
                </button>
              </li>
              <li>
                <button onClick={() => onSelectCategory('fashion')} className="hover:text-white transition-colors cursor-pointer">
                  Fashion & Apparel
                </button>
              </li>
              <li>
                <button onClick={() => onSelectCategory('home-living')} className="hover:text-white transition-colors cursor-pointer">
                  Home & Living
                </button>
              </li>
              <li>
                <button onClick={() => onSelectCategory('beauty')} className="hover:text-white transition-colors cursor-pointer">
                  Beauty & Wellness
                </button>
              </li>
              <li>
                <button onClick={() => onSelectCategory('sports')} className="hover:text-white transition-colors cursor-pointer">
                  Sports & Outdoors
                </button>
              </li>
              <li>
                <button onClick={() => onSelectCategory('groceries')} className="hover:text-white transition-colors cursor-pointer">
                  Gourmet & Groceries
                </button>
              </li>
            </ul>
          </div>

          {/* Quick Tracking & Services */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-xs uppercase tracking-wider">Logistics & Tracking</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={onOpenTracker} className="hover:text-white transition-colors cursor-pointer flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Public Order Tracker</span>
                </button>
              </li>
              <li>
                <button onClick={() => onToggleView('retailer')} className="hover:text-white transition-colors cursor-pointer flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Inventory Movement Ledger</span>
                </button>
              </li>
              <li>
                <button onClick={() => onToggleView('retailer')} className="hover:text-white transition-colors cursor-pointer flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Retailer Dispatch Portal</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Promos & Discounts */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-xs uppercase tracking-wider">Promotional Codes</h4>
            <div className="space-y-2 bg-slate-800/60 p-3 rounded-2xl border border-slate-700/60">
              <div>
                <span className="font-mono text-amber-300 font-bold block text-xs">WELCOME20</span>
                <span className="text-[10px] text-slate-400">20% off for first-time shoppers</span>
              </div>
              <div className="border-t border-slate-700/60 pt-1.5">
                <span className="font-mono text-amber-300 font-bold block text-xs">SAVE10</span>
                <span className="text-[10px] text-slate-400">10% off on orders above $50</span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>© 2026 OmniRetail Inc. All rights reserved. Built with Vite, React, Tailwind CSS, Express & SQLite.</p>
          <button
            onClick={scrollToTop}
            className="flex items-center gap-1 text-slate-400 hover:text-white cursor-pointer"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </footer>
  );
}
