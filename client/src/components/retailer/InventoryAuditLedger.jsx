import React, { useState, useEffect } from 'react';
import { 
  History, 
  Search, 
  Filter, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  RotateCcw, 
  Sliders, 
  Layers,
  Calendar,
  CheckCircle2
} from 'lucide-react';
import { api } from '../../api';

export default function InventoryAuditLedger() {
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [changeTypeFilter, setChangeTypeFilter] = useState('all');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await api.getInventoryLogs({
        search,
        change_type: changeTypeFilter !== 'all' ? changeTypeFilter : undefined
      });
      if (res.success) {
        setLogs(res.data);
        setStats(res.stats);
      }
    } catch (err) {
      console.error('Error fetching inventory logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [changeTypeFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchLogs();
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <History className="w-5 h-5 text-indigo-600" />
          Backend Inventory Movement Audit Ledger
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Immutable event log tracking all stock sales deductions, restocks, and order return restorations.
        </p>
      </div>

      {/* KPI Stat Cards */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] text-slate-500 font-medium">Total Logged Events</span>
              <h4 className="text-lg font-black text-slate-900">{stats.total_events} Records</h4>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
              <ArrowDownCircle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] text-slate-500 font-medium">Units Sold & Deducted</span>
              <h4 className="text-lg font-black text-rose-600">-{stats.total_units_sold || 0} Units</h4>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <ArrowUpCircle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] text-slate-500 font-medium">Units Inbound Restocked</span>
              <h4 className="text-lg font-black text-emerald-600">+{stats.total_units_restocked || 0} Units</h4>
            </div>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product, SKU, Order ID, or reference..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-indigo-500"
          />
        </form>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={changeTypeFilter}
            onChange={(e) => setChangeTypeFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white font-medium"
          >
            <option value="all">All Movement Types</option>
            <option value="order_sale">Customer Order Deduction (Sale)</option>
            <option value="manual_restock">Manual Restock Intake</option>
            <option value="order_cancellation">Order Cancellation Return</option>
            <option value="adjustment">Inventory Adjustment</option>
          </select>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3.5 px-4">Timestamp</th>
                <th className="py-3.5 px-4">Item & SKU</th>
                <th className="py-3.5 px-4">Change Type</th>
                <th className="py-3.5 px-4">Quantity Change</th>
                <th className="py-3.5 px-4">Stock After Change</th>
                <th className="py-3.5 px-4">Reference / Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    Loading ledger records...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    No inventory movement records found.
                  </td>
                </tr>
              ) : (
                logs.map((log) => {
                  const isPositive = log.quantity_change > 0;
                  return (
                    <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 font-mono text-slate-500 text-[11px]">
                        {log.timestamp}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-900 block">{log.product_name || 'Item'}</span>
                        <span className="text-[10px] font-mono text-slate-400">{log.sku}</span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider inline-flex items-center gap-1 ${
                          log.change_type === 'order_sale'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : log.change_type === 'manual_restock'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : log.change_type === 'order_cancellation'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                        }`}>
                          {log.change_type === 'order_sale' && <ArrowDownCircle className="w-3 h-3" />}
                          {log.change_type === 'manual_restock' && <ArrowUpCircle className="w-3 h-3" />}
                          {log.change_type === 'order_cancellation' && <RotateCcw className="w-3 h-3" />}
                          {log.change_type.replace(/_/g, ' ')}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`font-mono font-black text-sm ${isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {isPositive ? `+${log.quantity_change}` : log.quantity_change}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-mono font-bold text-slate-800">
                        {log.quantity_after} units
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-mono text-indigo-600 font-bold block text-[11px]">{log.reference_id || 'N/A'}</span>
                        <span className="text-slate-500 text-[10px] block mt-0.5">{log.notes || 'No extra notes'}</span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
