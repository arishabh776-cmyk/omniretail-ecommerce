import React, { useState } from 'react';
import { 
  Truck, 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  ArrowRight, 
  ExternalLink,
  Plus,
  X,
  MapPin,
  Package
} from 'lucide-react';
import { api } from '../../api';

export default function OrderFulfillment({
  orders = [],
  onRefreshOrders,
  onOpenOrderInTracker
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeModalOrder, setActiveModalOrder] = useState(null); // for custom milestone
  const [milestoneStatus, setMilestoneStatus] = useState('Facility Departure');
  const [milestoneLocation, setMilestoneLocation] = useState('Central Sorting Hub');
  const [milestoneDesc, setMilestoneDesc] = useState('Departed hub en route to regional distribution centre');
  const [milestoneLoading, setMilestoneLoading] = useState(false);

  const filteredOrders = orders.filter(ord => {
    const matchesStatus = statusFilter === 'all' || ord.order_status === statusFilter;
    const matchesSearch = !search || 
      ord.id.toLowerCase().includes(search.toLowerCase()) ||
      ord.tracking_number.toLowerCase().includes(search.toLowerCase()) ||
      ord.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      ord.customer_email.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.updateOrderStatus(orderId, newStatus);
      onRefreshOrders();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleAddMilestone = async (e) => {
    e.preventDefault();
    if (!activeModalOrder) return;

    setMilestoneLoading(true);
    try {
      await api.addTrackingEvent(activeModalOrder.id, {
        status: milestoneStatus,
        location: milestoneLocation,
        description: milestoneDesc
      });
      setActiveModalOrder(null);
      onRefreshOrders();
    } catch (err) {
      alert('Failed to append tracking milestone');
    } finally {
      setMilestoneLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'delivered':
        return <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full font-bold text-[11px]">Delivered</span>;
      case 'out_for_delivery':
        return <span className="bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-full font-bold text-[11px] animate-pulse">Out for Delivery</span>;
      case 'shipped':
        return <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-1 rounded-full font-bold text-[11px]">Shipped / In Transit</span>;
      case 'processing':
        return <span className="bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-full font-bold text-[11px]">Processing / Packed</span>;
      case 'cancelled':
        return <span className="bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-1 rounded-full font-bold text-[11px]">Cancelled</span>;
      default:
        return <span className="bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-full font-bold text-[11px]">Order Placed</span>;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Truck className="w-5 h-5 text-indigo-600" />
            Fulfillment & Logistics Dispatch
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Advance order status, dispatch to carriers, and add real-time GPS tracking checkpoints.
          </p>
        </div>

        <span className="text-xs font-semibold text-slate-500 self-start sm:self-auto bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
          Total Orders: <strong className="text-slate-900">{orders.length}</strong>
        </span>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Order ID, Tracking Code, Customer, or Email..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white font-medium"
          >
            <option value="all">All Order Statuses</option>
            <option value="placed">Placed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="out_for_delivery">Out for Delivery</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3.5 px-4">Order & Tracking</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Carrier & ETA</th>
                <th className="py-3.5 px-4">Total & Items</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Advance Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    No orders found matching the filter criteria.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="space-y-0.5">
                        <span className="font-bold text-slate-900 font-mono text-sm block">{ord.id}</span>
                        <div className="flex items-center gap-1 text-[11px] font-mono text-indigo-600 font-semibold">
                          <span>{ord.tracking_number}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 block">{ord.created_at?.slice(0, 16)}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-900 block">{ord.customer_name}</span>
                      <span className="text-[10px] text-slate-500 block">{ord.customer_email}</span>
                      {ord.shipping_address && (
                        <span className="text-[10px] text-slate-400 block mt-0.5 truncate max-w-[150px]">
                          {ord.shipping_address.city}, {ord.shipping_address.state}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-800 block flex items-center gap-1">
                        <Truck className="w-3.5 h-3.5 text-indigo-500" />
                        {ord.carrier}
                      </span>
                      <span className="text-[10px] text-emerald-600 font-medium block mt-0.5">
                        ETA: {ord.estimated_delivery || 'Standard Delivery'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-black text-slate-900 block text-sm">${ord.total_amount.toFixed(2)}</span>
                      <span className="text-[10px] text-slate-500 block">{ord.total_items || 1} item(s)</span>
                    </td>

                    <td className="py-3.5 px-4">
                      {getStatusBadge(ord.order_status)}
                    </td>

                    <td className="py-3.5 px-4">
                      <select
                        value={ord.order_status}
                        onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                        className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 outline-none focus:bg-white focus:border-indigo-500 cursor-pointer"
                      >
                        <option value="placed">1. Placed</option>
                        <option value="processing">2. Processing (Warehouse)</option>
                        <option value="shipped">3. Shipped (In Transit)</option>
                        <option value="out_for_delivery">4. Out for Delivery</option>
                        <option value="delivered">5. Delivered</option>
                        <option value="cancelled">Cancelled (Restock)</option>
                      </select>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setActiveModalOrder(ord)}
                          className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-lg border border-indigo-200 text-[10px] cursor-pointer"
                          title="Append custom tracking event"
                        >
                          + Milestone
                        </button>

                        <button
                          onClick={() => onOpenOrderInTracker(ord.tracking_number)}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                          title="Open in Live Customer Tracker"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Custom Milestone Modal */}
      {activeModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div 
            className="relative bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Add Logistics Milestone</h3>
                  <span className="text-xs text-slate-500 font-mono">Order {activeModalOrder.id}</span>
                </div>
              </div>
              <button
                onClick={() => setActiveModalOrder(null)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddMilestone} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Checkpoint Status Title *</label>
                <input
                  type="text"
                  required
                  value={milestoneStatus}
                  onChange={(e) => setMilestoneStatus(e.target.value)}
                  placeholder="e.g. Scanned at Sorting Facility Hub"
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:border-indigo-500 outline-none font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Hub / Facility Location</label>
                <input
                  type="text"
                  value={milestoneLocation}
                  onChange={(e) => setMilestoneLocation(e.target.value)}
                  placeholder="e.g. Denver Sorting Hub, Terminal 3"
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:border-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Logistics Note & Event Details *</label>
                <textarea
                  rows="3"
                  required
                  value={milestoneDesc}
                  onChange={(e) => setMilestoneDesc(e.target.value)}
                  placeholder="Provide tracking context for the recipient..."
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:border-indigo-500 outline-none"
                ></textarea>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveModalOrder(null)}
                  className="px-4 py-2 text-slate-600 hover:text-slate-800 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={milestoneLoading}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md cursor-pointer disabled:opacity-50"
                >
                  {milestoneLoading ? 'Logging...' : 'Save Milestone Checkpoint'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
