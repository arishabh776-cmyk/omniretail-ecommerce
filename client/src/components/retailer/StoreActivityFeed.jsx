import React, { useState, useEffect, useRef } from 'react';
import { 
  Activity, 
  Clock, 
  ShoppingCart, 
  Truck, 
  PlusCircle, 
  RefreshCw, 
  Layers, 
  ShieldCheck, 
  Lock, 
  LogOut, 
  AlertTriangle, 
  Search, 
  Filter, 
  Download, 
  UserCheck, 
  Radio, 
  CheckCircle2, 
  MapPin, 
  Tag, 
  ArrowRight,
  ExternalLink,
  Code2
} from 'lucide-react';
import { api } from '../../api';

export default function StoreActivityFeed() {
  const [activities, setActivities] = useState([]);
  const [stats, setStats] = useState({
    total_events: 0,
    total_admin_logins: 0,
    total_admin_actions: 0,
    total_logistics_dispatches: 0,
    total_restocks: 0,
    total_catalog_changes: 0,
    total_customer_orders: 0
  });
  const [loading, setLoading] = useState(true);

  // Filters
  const [eventTypeFilter, setEventTypeFilter] = useState('all');
  const [actorTypeFilter, setActorTypeFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastRefreshedAt, setLastRefreshedAt] = useState(new Date());
  const [expandedRawIds, setExpandedRawIds] = useState(new Set());

  const autoRefreshIntervalRef = useRef(null);

  const fetchActivities = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await api.getActivityLogs({
        event_type: eventTypeFilter !== 'all' ? eventTypeFilter : undefined,
        actor_type: actorTypeFilter !== 'all' ? actorTypeFilter : undefined,
        search: searchQuery.trim() || undefined,
        limit: 100
      });

      if (res.success) {
        setActivities(res.data || []);
        if (res.stats) {
          setStats(res.stats);
        }
        setLastRefreshedAt(new Date());
      }
    } catch (err) {
      console.error('Error fetching activities:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, [eventTypeFilter, actorTypeFilter, searchQuery]);

  // Auto-polling every 8 seconds when active
  useEffect(() => {
    if (autoRefresh) {
      autoRefreshIntervalRef.current = setInterval(() => {
        fetchActivities(true);
      }, 8000);
    } else {
      if (autoRefreshIntervalRef.current) clearInterval(autoRefreshIntervalRef.current);
    }
    return () => {
      if (autoRefreshIntervalRef.current) clearInterval(autoRefreshIntervalRef.current);
    };
  }, [autoRefresh, eventTypeFilter, actorTypeFilter, searchQuery]);

  const toggleRawJson = (id) => {
    setExpandedRawIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleExportJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(activities, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `OmniRetail_Admin_Audit_Log_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const getEventBadge = (type) => {
    switch (type) {
      case 'ADMIN_LOGIN':
        return {
          icon: <Lock className="w-4 h-4 text-emerald-600" />,
          bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          dot: 'bg-emerald-500',
          label: 'Admin Login'
        };
      case 'ADMIN_LOGOUT':
        return {
          icon: <LogOut className="w-4 h-4 text-slate-600" />,
          bg: 'bg-slate-100 text-slate-700 border-slate-300',
          dot: 'bg-slate-400',
          label: 'Admin Logout'
        };
      case 'ADMIN_LOGIN_FAILED':
        return {
          icon: <AlertTriangle className="w-4 h-4 text-rose-600" />,
          bg: 'bg-rose-50 text-rose-700 border-rose-200',
          dot: 'bg-rose-500',
          label: 'Login Failed'
        };
      case 'STATUS_UPDATED':
        return {
          icon: <Truck className="w-4 h-4 text-indigo-600" />,
          bg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
          dot: 'bg-indigo-500',
          label: 'Status Dispatch'
        };
      case 'TRACKING_EVENT_ADDED':
        return {
          icon: <MapPin className="w-4 h-4 text-violet-600" />,
          bg: 'bg-violet-50 text-violet-700 border-violet-200',
          dot: 'bg-violet-500',
          label: 'Checkpoint Scan'
        };
      case 'STOCK_RESTOCKED':
        return {
          icon: <RefreshCw className="w-4 h-4 text-amber-600" />,
          bg: 'bg-amber-50 text-amber-700 border-amber-200',
          dot: 'bg-amber-500',
          label: 'Stock Restock'
        };
      case 'PRODUCT_ADDED':
        return {
          icon: <PlusCircle className="w-4 h-4 text-teal-600" />,
          bg: 'bg-teal-50 text-teal-700 border-teal-200',
          dot: 'bg-teal-500',
          label: 'Product Added'
        };
      case 'PRODUCT_EDITED':
        return {
          icon: <Tag className="w-4 h-4 text-blue-600" />,
          bg: 'bg-blue-50 text-blue-700 border-blue-200',
          dot: 'bg-blue-500',
          label: 'Product Edited'
        };
      case 'PRODUCT_DELETED':
        return {
          icon: <AlertTriangle className="w-4 h-4 text-rose-600" />,
          bg: 'bg-rose-50 text-rose-700 border-rose-200',
          dot: 'bg-rose-500',
          label: 'Product Removed'
        };
      case 'ORDER_PLACED':
        return {
          icon: <ShoppingCart className="w-4 h-4 text-sky-600" />,
          bg: 'bg-sky-50 text-sky-700 border-sky-200',
          dot: 'bg-sky-500',
          label: 'Customer Order'
        };
      default:
        return {
          icon: <Activity className="w-4 h-4 text-slate-600" />,
          bg: 'bg-slate-100 text-slate-700 border-slate-200',
          dot: 'bg-slate-500',
          label: type.replace(/_/g, ' ')
        };
    }
  };

  const formatRelativeTime = (timestamp) => {
    try {
      const now = new Date();
      const past = new Date(timestamp.replace(' ', 'T') + 'Z');
      const diffSec = Math.floor((now - past) / 1000);
      if (diffSec < 10) return 'Just now';
      if (diffSec < 60) return `${diffSec}s ago`;
      const diffMin = Math.floor(diffSec / 60);
      if (diffMin < 60) return `${diffMin}m ago`;
      const diffHour = Math.floor(diffMin / 60);
      if (diffHour < 24) return `${diffHour}h ago`;
      const diffDays = Math.floor(diffHour / 24);
      return `${diffDays}d ago`;
    } catch {
      return timestamp;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header & Live Telemetry Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-md flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-indigo-600" />
              Administrative Audit Ledger
            </span>
            <div className="flex items-center gap-1 text-[11px] font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>{autoRefresh ? 'Live Stream Active' : 'Auto-Sync Paused'}</span>
            </div>
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            Admin Logins & Operational Activity Feed
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Real-time compliance ledger recording administrative logins, session terminations, carrier dispatches, GPS tracking milestones, catalog adjustments, and inventory intake.
          </p>
        </div>

        {/* Live Controls */}
        <div className="flex items-center gap-2 flex-wrap self-start md:self-auto">
          {/* Auto Refresh Toggle */}
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`px-3 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all cursor-pointer ${
              autoRefresh 
                ? 'bg-emerald-50 text-emerald-700 border-emerald-300' 
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
            title="Toggle Real-Time 8s Auto Polling"
          >
            <Radio className={`w-3.5 h-3.5 ${autoRefresh ? 'animate-pulse text-emerald-600' : 'text-slate-400'}`} />
            <span>{autoRefresh ? 'Auto-Sync: ON' : 'Auto-Sync: OFF'}</span>
          </button>

          {/* Manual Refresh Button */}
          <button
            onClick={() => fetchActivities(false)}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold border border-slate-200 flex items-center gap-1.5 transition-all cursor-pointer"
            title="Refresh Feed Immediately"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-600' : 'text-slate-600'}`} />
            <span>Refresh</span>
          </button>

          {/* Export JSON Button */}
          <button
            onClick={handleExportJson}
            className="px-3.5 py-2 bg-slate-900 hover:bg-indigo-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
            title="Download JSON Audit Trail"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Trail</span>
          </button>
        </div>
      </div>

      {/* KPI Overview Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Admin Logins */}
        <div 
          onClick={() => setEventTypeFilter(eventTypeFilter === 'admin_sessions' ? 'all' : 'admin_sessions')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            eventTypeFilter === 'admin_sessions' 
              ? 'bg-indigo-50 border-indigo-300 ring-2 ring-indigo-500/20' 
              : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Admin Logins</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2 font-mono">
            {stats.total_admin_logins}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            <span>Active session credentials verified</span>
          </div>
        </div>

        {/* Card 2: Total Admin Actions */}
        <div 
          onClick={() => setActorTypeFilter(actorTypeFilter === 'admin' ? 'all' : 'admin')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            actorTypeFilter === 'admin' 
              ? 'bg-indigo-50 border-indigo-300 ring-2 ring-indigo-500/20' 
              : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Admin Actions ("Their Doing")</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2 font-mono">
            {stats.total_admin_actions}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Logins, order dispatches, restocks & edits
          </div>
        </div>

        {/* Card 3: Logistics Dispatches */}
        <div 
          onClick={() => setEventTypeFilter(eventTypeFilter === 'logistics' ? 'all' : 'logistics')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            eventTypeFilter === 'logistics' 
              ? 'bg-indigo-50 border-indigo-300 ring-2 ring-indigo-500/20' 
              : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Logistics Milestones</span>
            <div className="w-8 h-8 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2 font-mono">
            {stats.total_logistics_dispatches}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Status advances & carrier scans
          </div>
        </div>

        {/* Card 4: Inventory & Catalog Changes */}
        <div 
          onClick={() => setEventTypeFilter(eventTypeFilter === 'inventory' ? 'all' : 'inventory')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            eventTypeFilter === 'inventory' 
              ? 'bg-indigo-50 border-indigo-300 ring-2 ring-indigo-500/20' 
              : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Inventory & Restocks</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <RefreshCw className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2 font-mono">
            {stats.total_restocks + stats.total_catalog_changes}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Stock intake & catalog modifications
          </div>
        </div>

      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-3">
        
        {/* Search input + Actor filter pills */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Filter by admin officer, order ID, product name, IP, or keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 hover:bg-slate-100/80 focus:bg-white pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 focus:border-indigo-500 outline-none text-xs font-medium text-slate-800 transition-all placeholder:text-slate-400"
            />
          </div>

          <div className="flex items-center gap-1.5 self-end md:self-auto text-xs">
            <span className="text-slate-400 font-semibold mr-1 text-[11px] uppercase tracking-wider">Actor:</span>
            {[
              { id: 'all', label: 'All Events' },
              { id: 'admin', label: '🛡️ Admins Only' },
              { id: 'customer', label: '🛍️ Customers' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActorTypeFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                  actorTypeFilter === tab.id
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Event Category Tabs */}
        <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 flex-wrap text-xs">
          <span className="text-slate-400 font-semibold mr-1 text-[11px] uppercase tracking-wider flex items-center gap-1">
            <Filter className="w-3 h-3 text-indigo-500" />
            Category:
          </span>

          {[
            { id: 'all', label: 'All Operations' },
            { id: 'admin_sessions', label: '🔐 Admin Logins & Sessions' },
            { id: 'logistics', label: '🚚 Dispatches & Milestones' },
            { id: 'inventory', label: '📦 Stock Restocks' },
            { id: 'catalog', label: '🏷️ Catalog Edits' },
            { id: 'ORDER_PLACED', label: '🛒 Customer Orders' }
          ].map(cat => {
            const isSelected = eventTypeFilter === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setEventTypeFilter(cat.id)}
                className={`px-3 py-1.5 rounded-xl font-semibold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

      </div>

      {/* Main Timeline Card List */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
        
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700">Chronological Event Stream</span>
            <span className="text-xs font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
              Showing {activities.length} records
            </span>
          </div>

          <span className="text-[11px] text-slate-400 font-mono">
            Synced: {lastRefreshedAt.toLocaleTimeString()}
          </span>
        </div>

        {loading ? (
          <div className="py-16 text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
            <p className="text-xs font-bold text-slate-600">Retrieving audit telemetry...</p>
          </div>
        ) : activities.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Activity className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">No activity events match your filter criteria</h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Try clearing search terms or selecting "All Operations" to see the full system trail.
            </p>
            <button
              onClick={() => {
                setEventTypeFilter('all');
                setActorTypeFilter('all');
                setSearchQuery('');
              }}
              className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-xl cursor-pointer hover:bg-indigo-700"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="relative pl-6 space-y-5 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
            {activities.map((act) => {
              const badge = getEventBadge(act.event_type);
              const isAdminActor = act.actor.startsWith('Admin') || act.event_type.startsWith('ADMIN_');
              const isExpandedRaw = expandedRawIds.has(act.id);

              return (
                <div key={act.id} className="relative group">
                  
                  {/* Timeline Node Dot */}
                  <div className="absolute -left-[27px] top-3.5 w-5 h-5 rounded-full bg-white border-2 border-slate-300 group-hover:border-indigo-600 flex items-center justify-center transition-colors shadow-xs">
                    <div className={`w-2 h-2 rounded-full ${badge.dot}`}></div>
                  </div>

                  {/* Event Card */}
                  <div className="bg-slate-50/80 hover:bg-slate-50 p-4.5 rounded-2xl border border-slate-200/90 transition-all hover:border-slate-300 hover:shadow-xs space-y-3">
                    
                    {/* Header: Event Type + Actor + Badges + Timestamp */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        
                        {/* Event Category Tag */}
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border ${badge.bg}`}>
                          {badge.icon}
                          <span>{badge.label}</span>
                        </span>

                        {/* Admin Badge */}
                        {isAdminActor && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-slate-900 text-emerald-400 border border-slate-800">
                            <ShieldCheck className="w-3 h-3 text-emerald-400" />
                            <span>Authenticated Admin</span>
                          </span>
                        )}

                        <span className="text-slate-300">•</span>

                        {/* Actor Name */}
                        <span className="text-xs font-bold text-slate-800">
                          {act.actor}
                        </span>

                      </div>

                      {/* Timestamps */}
                      <div className="flex items-center gap-2 text-right">
                        <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md font-mono">
                          {formatRelativeTime(act.timestamp)}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {act.timestamp}
                        </span>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-slate-800 font-semibold leading-relaxed">
                      {act.description}
                    </p>

                    {/* Metadata Structured Badges */}
                    {act.metadata && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
                        
                        {/* Admin Login Telemetry */}
                        {act.metadata.email && (
                          <span className="bg-white text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200 font-mono">
                            📧 {act.metadata.email}
                          </span>
                        )}

                        {act.metadata.ip && (
                          <span className="bg-white text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200 font-mono">
                            🌐 IP: {act.metadata.ip}
                          </span>
                        )}

                        {act.metadata.sessionStatus && (
                          <span className={`px-2.5 py-1 rounded-lg border font-mono font-bold ${
                            act.metadata.sessionStatus === 'ACTIVE' 
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                              : 'bg-slate-100 text-slate-600 border-slate-300'
                          }`}>
                            ⚡ Session: {act.metadata.sessionStatus}
                          </span>
                        )}

                        {/* Order & Dispatch Metadata */}
                        {act.metadata.orderId && (
                          <span className="bg-indigo-50 text-indigo-700 font-bold px-2.5 py-1 rounded-lg border border-indigo-200 font-mono">
                            📦 Order: #{act.metadata.orderId}
                          </span>
                        )}

                        {act.metadata.carrier && (
                          <span className="bg-white text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200 font-medium">
                            🚚 {act.metadata.carrier}
                          </span>
                        )}

                        {act.metadata.status && (
                          <span className="bg-violet-50 text-violet-700 font-bold uppercase px-2.5 py-1 rounded-lg border border-violet-200">
                            🏷️ Stage: {act.metadata.status}
                          </span>
                        )}

                        {act.metadata.location && (
                          <span className="bg-white text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200 font-medium">
                            📍 {act.metadata.location}
                          </span>
                        )}

                        {/* Stock & Product Metadata */}
                        {act.metadata.restocked && (
                          <span className="bg-emerald-50 text-emerald-700 font-bold px-2.5 py-1 rounded-lg border border-emerald-200 font-mono">
                            📈 +{act.metadata.restocked} Units
                          </span>
                        )}

                        {act.metadata.newStock !== undefined && (
                          <span className="bg-white text-slate-700 font-bold px-2.5 py-1 rounded-lg border border-slate-200 font-mono">
                            Balance: {act.metadata.newStock} in stock
                          </span>
                        )}

                        {act.metadata.sku && (
                          <span className="bg-white text-slate-600 px-2.5 py-1 rounded-lg border border-slate-200 font-mono">
                            SKU: {act.metadata.sku}
                          </span>
                        )}

                        {act.metadata.totalAmount && (
                          <span className="bg-emerald-50 text-emerald-800 font-bold px-2.5 py-1 rounded-lg border border-emerald-200 font-mono">
                            ${Number(act.metadata.totalAmount).toFixed(2)}
                          </span>
                        )}

                        {/* Raw JSON Inspector Toggle */}
                        <button
                          onClick={() => toggleRawJson(act.id)}
                          className="text-[10px] text-slate-500 hover:text-indigo-600 font-semibold px-2 py-1 rounded-md hover:bg-white border border-transparent hover:border-slate-200 transition-colors ml-auto cursor-pointer flex items-center gap-1"
                          title="Toggle Raw JSON Payload"
                        >
                          <Code2 className="w-3 h-3" />
                          <span>{isExpandedRaw ? 'Hide Payload' : 'Raw JSON'}</span>
                        </button>
                      </div>
                    )}

                    {/* Expandable Raw JSON View */}
                    {isExpandedRaw && act.metadata && (
                      <div className="pt-2">
                        <pre className="text-[10px] font-mono bg-slate-900 text-emerald-400 p-3 rounded-xl overflow-x-auto border border-slate-800">
                          {JSON.stringify(act.metadata, null, 2)}
                        </pre>
                      </div>
                    )}

                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>

    </div>
  );
}
