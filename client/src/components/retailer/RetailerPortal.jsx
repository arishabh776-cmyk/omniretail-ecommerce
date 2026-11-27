import React, { useState } from 'react';
import { 
  Store, 
  Layers, 
  Truck, 
  History, 
  Activity, 
  ArrowLeft, 
  LayoutDashboard,
  ShieldCheck,
  LogOut,
  UserCheck
} from 'lucide-react';
import RetailerDashboard from './RetailerDashboard';
import ProductManagement from './ProductManagement';
import OrderFulfillment from './OrderFulfillment';
import InventoryAuditLedger from './InventoryAuditLedger';
import StoreActivityFeed from './StoreActivityFeed';

export default function RetailerPortal({
  products = [],
  categories = [],
  orders = [],
  onRefreshProducts,
  onRefreshOrders,
  onBackToShop,
  onOpenOrderInTracker,
  adminUser,
  onAdminLogout
}) {
  const [activeTab, setActiveTab] = useState('dashboard');

  const navItems = [
    { id: 'dashboard', label: 'Operations Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Products & Inventory', icon: Layers },
    { id: 'orders', label: 'Logistics & Tracking Dispatch', icon: Truck },
    { id: 'inventory', label: 'Backend Inventory Ledger', icon: History },
    { id: 'activities', label: 'Store Activity Feed', icon: Activity }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      
      {/* Top Banner with Admin User Profile Badge */}
      <div className="bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-2xl border border-indigo-500/20">
        
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-black px-2.5 py-0.5 rounded-full border border-emerald-400/30 uppercase tracking-widest flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              Authenticated Admin Console
            </span>
            {adminUser && (
              <span className="text-slate-300 text-xs font-semibold">
                Officer: <strong className="text-white">{adminUser.name}</strong> ({adminUser.email})
              </span>
            )}
          </div>

          <h1 className="text-3xl font-black tracking-tight text-white flex items-center gap-2.5">
            <Truck className="w-8 h-8 text-indigo-400" />
            <span>Retail & Logistics Control Center</span>
          </h1>
          <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
            Manage multi-category inventory, monitor real-time stock balances, dispatch shipments to carriers, and append live GPS tracking milestones.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <button
            onClick={onBackToShop}
            className="bg-white/10 hover:bg-white/15 text-white text-xs font-semibold px-4 py-2.5 rounded-xl border border-white/20 flex items-center gap-1.5 transition-all cursor-pointer backdrop-blur-xs"
          >
            <ArrowLeft className="w-4 h-4 text-indigo-300" />
            <span>Storefront Catalog</span>
          </button>

          {adminUser && (
            <button
              onClick={onAdminLogout}
              className="bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-500/30 text-xs font-semibold px-3 py-2.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
              title="End Admin Session"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          )}
        </div>

      </div>

      {/* Subnav Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto pb-1 scrollbar-none">
        {navItems.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-xs font-bold whitespace-nowrap rounded-2xl flex items-center gap-2 transition-all cursor-pointer ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80'
              }`}
            >
              <tab.icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Views */}
      <div className="pt-2">
        {activeTab === 'dashboard' && (
          <RetailerDashboard
            onNavigateTab={setActiveTab}
            onOpenOrderInTracker={onOpenOrderInTracker}
          />
        )}

        {activeTab === 'products' && (
          <ProductManagement
            products={products}
            categories={categories}
            onRefreshProducts={onRefreshProducts}
          />
        )}

        {activeTab === 'orders' && (
          <OrderFulfillment
            orders={orders}
            onRefreshOrders={onRefreshOrders}
            onOpenOrderInTracker={onOpenOrderInTracker}
          />
        )}

        {activeTab === 'inventory' && (
          <InventoryAuditLedger />
        )}

        {activeTab === 'activities' && (
          <StoreActivityFeed />
        )}
      </div>

    </div>
  );
}
