import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Truck, 
  Package, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Calendar, 
  Copy, 
  Check, 
  AlertCircle,
  ArrowLeft,
  ShieldCheck,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { api } from '../api';

export default function OrderTrackerView({
  initialTrackingCode = '',
  onBackToShop
}) {
  const [searchInput, setSearchInput] = useState(initialTrackingCode || '');
  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialTrackingCode) {
      setSearchInput(initialTrackingCode);
      handleTrack(initialTrackingCode);
    } else {
      // Default load sample order
      handleTrack('ORD-76239');
    }
  }, [initialTrackingCode]);

  const handleTrack = async (codeToSearch) => {
    const code = (codeToSearch || searchInput).trim();
    if (!code) return;

    setLoading(true);
    setErrorMessage('');

    try {
      const res = await api.trackOrder(code);
      if (res.success) {
        setTrackingData(res.data);
      } else {
        setTrackingData(null);
        setErrorMessage(res.error || 'No shipment found matching that code');
      }
    } catch (err) {
      setTrackingData(null);
      setErrorMessage('Network error connecting to tracking system');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const STAGES = [
    { key: 'placed', label: 'Order Placed', desc: 'Verified & Confirmed' },
    { key: 'processing', label: 'Processing', desc: 'Packed & Labeled' },
    { key: 'shipped', label: 'In Transit', desc: 'Handed to Carrier' },
    { key: 'out_for_delivery', label: 'Out for Delivery', desc: 'With Local Courier' },
    { key: 'delivered', label: 'Delivered', desc: 'Signed & Completed' }
  ];

  const getStageIndex = (status) => {
    switch (status) {
      case 'placed': return 0;
      case 'confirmed': return 0;
      case 'processing': return 1;
      case 'shipped': return 2;
      case 'out_for_delivery': return 3;
      case 'delivered': return 4;
      default: return 0;
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-in fade-in duration-300">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <button
            onClick={onBackToShop}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Storefront Catalog</span>
          </button>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <Truck className="w-8 h-8 text-indigo-600" />
            Live Shipment & Order Tracking
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time backend logistics ledger with milestone GPS checkpoints and carrier updates.
          </p>
        </div>

        {/* Quick Sample Chips */}
        <div className="flex items-center gap-2 flex-wrap text-xs">
          <span className="text-slate-400 font-medium">Quick Demo:</span>
          <button
            onClick={() => { setSearchInput('ORD-76239'); handleTrack('ORD-76239'); }}
            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono text-[11px] rounded-lg transition-colors cursor-pointer"
          >
            ORD-76239 (In Transit)
          </button>
          <button
            onClick={() => { setSearchInput('ORD-89412'); handleTrack('ORD-89412'); }}
            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono text-[11px] rounded-lg transition-colors cursor-pointer"
          >
            ORD-89412 (Delivered)
          </button>
        </div>
      </div>

      {/* Search Input Box */}
      <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-200 shadow-md">
        <form
          onSubmit={(e) => { e.preventDefault(); handleTrack(); }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-4 top-3.5 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Enter your Order ID (e.g. ORD-76239) or Tracking Number (e.g. TRK-FX-89412351)..."
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium text-slate-900 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !searchInput.trim()}
            className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-2xl shadow-md shadow-indigo-600/30 flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
          >
            <Truck className="w-4 h-4" />
            <span>{loading ? 'Searching...' : 'Track Package'}</span>
          </button>
        </form>

        {errorMessage && (
          <div className="mt-4 p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Tracking Details View */}
      {trackingData && (
        <div className="space-y-6">
          
          {/* Status & Carrier Banner */}
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl border border-indigo-500/20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              
              <div className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <span className="bg-indigo-500/30 text-indigo-200 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider border border-indigo-400/30">
                    Status: {trackingData.order_status.replace(/_/g, ' ')}
                  </span>
                  <span className="text-slate-400 text-xs">
                    Placed on {new Date(trackingData.created_at).toLocaleDateString()}
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2">
                  <span>Tracking:</span>
                  <span className="text-indigo-300 font-mono">{trackingData.tracking_number}</span>
                  <button
                    onClick={() => handleCopy(trackingData.tracking_number)}
                    className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
                    title="Copy Tracking Number"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </h2>

                <p className="text-xs text-slate-300 flex items-center gap-2">
                  <span>Order Ref: <strong className="font-mono text-white">{trackingData.id}</strong></span>
                  <span>•</span>
                  <span>Customer: <strong className="text-white">{trackingData.customer_name}</strong></span>
                </p>
              </div>

              {/* Carrier & ETA Box */}
              <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 flex flex-col justify-between space-y-3 min-w-[240px]">
                <div>
                  <span className="text-[10px] text-slate-300 uppercase tracking-wider block font-semibold">Assigned Carrier</span>
                  <span className="text-sm font-bold text-white flex items-center gap-1.5 mt-0.5">
                    <Truck className="w-4 h-4 text-indigo-400" />
                    {trackingData.carrier}
                  </span>
                </div>
                <div className="border-t border-white/10 pt-2">
                  <span className="text-[10px] text-slate-300 uppercase tracking-wider block font-semibold">Estimated Delivery</span>
                  <span className="text-sm font-bold text-amber-300 flex items-center gap-1.5 mt-0.5">
                    <Calendar className="w-4 h-4 text-amber-300" />
                    {trackingData.estimated_delivery || 'In Transit'}
                  </span>
                </div>
              </div>

            </div>

            {/* Visual 5-Stage Step Progress Bar */}
            <div className="mt-8 pt-8 border-t border-white/10">
              <div className="relative">
                {/* Connecting Line */}
                <div className="absolute top-4 left-0 right-0 h-1 bg-white/20 rounded-full">
                  <div
                    className="h-full bg-emerald-400 rounded-full transition-all duration-700"
                    style={{
                      width: `${(getStageIndex(trackingData.order_status) / (STAGES.length - 1)) * 100}%`
                    }}
                  ></div>
                </div>

                {/* Milestones */}
                <div className="relative flex justify-between">
                  {STAGES.map((stg, idx) => {
                    const currentIdx = getStageIndex(trackingData.order_status);
                    const isPassed = idx <= currentIdx;
                    const isCurrent = idx === currentIdx;

                    return (
                      <div key={stg.key} className="flex flex-col items-center text-center max-w-[90px]">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                            isCurrent
                              ? 'bg-amber-400 text-slate-900 ring-4 ring-amber-400/30 scale-110 shadow-lg'
                              : isPassed
                              ? 'bg-emerald-400 text-slate-900'
                              : 'bg-slate-800 text-slate-400 border border-white/20'
                          }`}
                        >
                          {isPassed ? <Check className="w-4 h-4 stroke-[3]" /> : idx + 1}
                        </div>
                        <span className={`text-[11px] font-bold mt-2 ${isCurrent ? 'text-amber-300' : isPassed ? 'text-white' : 'text-slate-400'}`}>
                          {stg.label}
                        </span>
                        <span className="text-[9px] text-slate-400 hidden sm:block">
                          {stg.desc}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

          </div>

          {/* Grid: Checkpoints Timeline & Shipment Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left 7 cols: Step-by-Step Logistics Milestones */}
            <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <Clock className="w-5 h-5 text-indigo-600" />
                  Chronological Transit Checkpoints
                </h3>
                <span className="text-xs text-slate-400">
                  {trackingData.tracking_events?.length || 0} Events Recorded
                </span>
              </div>

              <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {trackingData.tracking_events && trackingData.tracking_events.length > 0 ? (
                  trackingData.tracking_events.map((evt, idx) => (
                    <div key={evt.id || idx} className="relative group">
                      {/* Checkpoint Dot */}
                      <div className="absolute -left-6 top-1 w-5 h-5 rounded-full bg-white border-2 border-indigo-600 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-indigo-600"></div>
                      </div>

                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 hover:border-indigo-300 transition-colors">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                          <span className="font-bold text-slate-900 text-sm">{evt.status}</span>
                          <span className="text-slate-500 font-mono text-[11px]">{evt.timestamp}</span>
                        </div>

                        {evt.location && (
                          <div className="flex items-center gap-1.5 text-xs text-indigo-600 font-medium mt-1">
                            <MapPin className="w-3.5 h-3.5" />
                            <span>{evt.location}</span>
                          </div>
                        )}

                        <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                          {evt.description}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic">No milestone events recorded yet.</p>
                )}
              </div>
            </div>

            {/* Right 5 cols: Destination Address & Items Breakdown */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Shipping Destination */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
                <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-indigo-600" />
                  Delivery Destination
                </h4>
                {trackingData.shipping_address ? (
                  <div className="text-xs text-slate-600 space-y-1 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                    <p className="font-bold text-slate-900">{trackingData.customer_name}</p>
                    <p>{trackingData.shipping_address.street}</p>
                    <p>{trackingData.shipping_address.city}, {trackingData.shipping_address.state} {trackingData.shipping_address.zip}</p>
                    <p>{trackingData.shipping_address.country}</p>
                    {trackingData.customer_phone && <p className="text-slate-500 pt-1">Tel: {trackingData.customer_phone}</p>}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">Standard Address</p>
                )}
              </div>

              {/* Package Contents */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Package className="w-4 h-4 text-indigo-600" />
                  Items in Shipment ({trackingData.items?.length || 0})
                </h4>

                <div className="space-y-3">
                  {trackingData.items?.map((itm) => (
                    <div key={itm.id} className="flex gap-3 text-xs items-center p-2 rounded-xl bg-slate-50 border border-slate-100">
                      {itm.product_image && (
                        <img src={itm.product_image} alt={itm.product_name} className="w-12 h-12 rounded-lg object-cover bg-white" />
                      )}
                      <div className="flex-1">
                        <span className="font-bold text-slate-800 line-clamp-1">{itm.product_name}</span>
                        <div className="flex items-center justify-between text-[11px] text-slate-500 mt-0.5">
                          <span>Qty: {itm.quantity}</span>
                          <span className="font-bold text-slate-900">${itm.total_price.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Total Paid */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-900">
                  <span>Total Amount Paid</span>
                  <span className="text-indigo-600 text-sm">${trackingData.total_amount?.toFixed(2)}</span>
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}
