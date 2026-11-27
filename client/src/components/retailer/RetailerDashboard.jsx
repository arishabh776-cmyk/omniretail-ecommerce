import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  ShoppingBag, 
  Package, 
  AlertTriangle, 
  TrendingUp, 
  Truck, 
  Layers, 
  ArrowUpRight, 
  CheckCircle2, 
  RefreshCw,
  Clock,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { api } from '../../api';

export default function RetailerDashboard({
  onNavigateTab,
  onOpenOrderInTracker
}) {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await api.getAnalytics();
      if (res.success) {
        setAnalytics(res.data);
      }
    } catch (err) {
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
        <p className="text-sm text-slate-500 font-medium">Aggregating real-time retail & backend tracking metrics...</p>
      </div>
    );
  }

  const kpis = analytics?.kpis || {};
  const revByCategory = analytics?.revenue_by_category || [];
  const topProducts = analytics?.top_products || [];
  const recentOrders = analytics?.recent_orders || [];
  const ordersByStatus = analytics?.orders_by_status || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      
      {/* Top Banner & Quick Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>Executive Retail Operations & Tracking Dashboard</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time financial performance, inventory velocity, and logistics tracking overview.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchAnalytics}
            className="p-2.5 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer border border-slate-200 bg-white shadow-xs"
            title="Refresh Metrics"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={() => onNavigateTab('products')}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer transition-all"
          >
            Manage Catalog & Restock
          </button>
        </div>
      </div>

      {/* 4 Core KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Revenue */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Gross Revenue</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-slate-900 mt-3 font-mono">
            ${kpis.total_revenue?.toFixed(2) || '0.00'}
          </h3>
          <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 mt-1">
            <TrendingUp className="w-3.5 h-3.5" />
            Active Sales Volume
          </span>
        </div>

        {/* Total Orders */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Orders</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-slate-900 mt-3 font-mono">
            {kpis.total_orders || 0}
          </h3>
          <span className="text-[11px] text-slate-500 font-medium block mt-1">
            Avg Order: <strong className="text-slate-800">${kpis.average_order_value?.toFixed(2) || '0.00'}</strong>
          </span>
        </div>

        {/* Low Stock Alerts */}
        <div 
          onClick={() => onNavigateTab('products')}
          className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden group cursor-pointer hover:border-amber-400 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Low Stock Warnings</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-amber-600 mt-3 font-mono">
            {kpis.low_stock_count || 0} SKUs
          </h3>
          <span className="text-[11px] text-amber-700 font-semibold block mt-1">
            Requires restock attention &rarr;
          </span>
        </div>

        {/* Inventory Units */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Warehouse Units</span>
            <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center font-bold">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-slate-900 mt-3 font-mono">
            {kpis.total_inventory_units || 0} Units
          </h3>
          <span className="text-[11px] text-slate-500 font-medium block mt-1">
            Across {kpis.total_products || 0} active catalog items
          </span>
        </div>

      </div>

      {/* Admin Audit Trail & Session Activity Quick Banner */}
      <div 
        onClick={() => onNavigateTab('activities')}
        className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-4.5 rounded-3xl border border-indigo-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 cursor-pointer hover:border-indigo-400/60 transition-all shadow-md group"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black tracking-tight text-white flex items-center gap-1.5">
                Admin Session Auditing & Action Feed
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            </div>
            <p className="text-[11px] text-slate-300 mt-0.5">
              Live chronological feed capturing admin logins, order dispatches, stock intake, and catalog modifications.
            </p>
          </div>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onNavigateTab('activities');
          }}
          className="px-3.5 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold border border-white/20 flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap self-end sm:self-auto"
        >
          <span>Open Full Activity Stream</span>
          <ArrowRight className="w-3.5 h-3.5 text-indigo-300" />
        </button>
      </div>

      {/* Grid: Category Revenue & Order Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Category Revenue Breakdown (7 cols) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-600" />
              Category Sales & Revenue Distribution
            </h3>
            <span className="text-xs text-slate-400">Categorized Performance</span>
          </div>

          <div className="space-y-4 pt-2">
            {revByCategory.map((cat, idx) => {
              const maxRev = revByCategory[0]?.total_revenue || 1;
              const percent = maxRev > 0 ? Math.round((cat.total_revenue / maxRev) * 100) : 0;

              return (
                <div key={cat.category_slug || idx} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">{cat.category_name}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-slate-400 font-mono text-[11px]">{cat.items_ordered} item(s) sold</span>
                      <span className="font-black text-slate-900 font-mono">${cat.total_revenue.toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(5, percent)}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Order Status Distribution (5 cols) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Truck className="w-4 h-4 text-indigo-600" />
              Live Order Lifecycle Stages
            </h3>
            <button
              onClick={() => onNavigateTab('orders')}
              className="text-xs text-indigo-600 font-semibold hover:underline cursor-pointer"
            >
              Fulfill Orders &rarr;
            </button>
          </div>

          <div className="space-y-2.5 pt-2">
            {[
              { status: 'delivered', label: 'Delivered to Customer', color: 'bg-emerald-500 text-emerald-700 bg-emerald-50' },
              { status: 'out_for_delivery', label: 'Out for Delivery (Courier)', color: 'bg-amber-500 text-amber-800 bg-amber-50' },
              { status: 'shipped', label: 'Shipped (In Transit)', color: 'bg-indigo-500 text-indigo-700 bg-indigo-50' },
              { status: 'processing', label: 'Warehouse Processing', color: 'bg-blue-500 text-blue-700 bg-blue-50' },
              { status: 'placed', label: 'Placed & Confirmed', color: 'bg-slate-400 text-slate-700 bg-slate-100' }
            ].map(stage => {
              const count = ordersByStatus.find(s => s.order_status === stage.status)?.count || 0;
              return (
                <div key={stage.status} className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${stage.color.split(' ')[0]}`}></span>
                    <span className="font-semibold text-slate-800">{stage.label}</span>
                  </div>
                  <span className="font-black text-slate-900 font-mono px-2 py-0.5 rounded-lg bg-white border border-slate-200">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Grid: Top Selling Products & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Top 5 Products (6 cols) */}
        <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-indigo-600" />
              Top Velocity Products
            </h3>
            <span className="text-xs text-slate-400">By Units Sold</span>
          </div>

          <div className="space-y-3">
            {topProducts.map((p, idx) => (
              <div key={p.id} className="flex items-center justify-between p-2 rounded-2xl hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="w-5 text-slate-400 font-bold text-xs">#{idx + 1}</span>
                  <img src={p.image_url} alt={p.name} className="w-10 h-10 rounded-xl object-cover bg-slate-100 border border-slate-200" />
                  <div>
                    <span className="font-bold text-slate-900 text-xs block line-clamp-1 max-w-[200px]">{p.name}</span>
                    <span className="text-[10px] text-slate-500 font-mono">Stock: {p.stock_quantity} left</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-bold text-slate-900 text-xs block">{p.total_sold} units sold</span>
                  <span className="text-[10px] text-emerald-600 font-bold">${p.total_sales_volume.toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Orders (6 cols) */}
        <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-600" />
              Latest Customer Transactions
            </h3>
            <button
              onClick={() => onNavigateTab('orders')}
              className="text-xs text-indigo-600 font-semibold hover:underline cursor-pointer"
            >
              View All &rarr;
            </button>
          </div>

          <div className="space-y-3">
            {recentOrders.map((ord) => (
              <div key={ord.id} className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 font-mono">{ord.id}</span>
                    <span className="text-[10px] bg-white px-2 py-0.5 rounded-md font-mono text-indigo-600 border border-slate-200 font-bold">
                      {ord.tracking_number}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 block mt-0.5">
                    {ord.customer_name} • ${ord.total_amount.toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-white border border-slate-200 text-slate-700">
                    {ord.order_status.replace(/_/g, ' ')}
                  </span>
                  <button
                    onClick={() => onOpenOrderInTracker(ord.tracking_number)}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-200 rounded-lg cursor-pointer"
                    title="Track in public view"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
