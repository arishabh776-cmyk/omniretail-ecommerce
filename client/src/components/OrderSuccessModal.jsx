import React, { useEffect, useState } from 'react';
import { 
  CheckCircle2, 
  Copy, 
  Check, 
  Truck, 
  ArrowRight, 
  Package, 
  Calendar,
  Layers,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function OrderSuccessModal({
  orderResult,
  onClose,
  onTrackOrder
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (orderResult) {
      // Fire confetti burst
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [orderResult]);

  if (!orderResult) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(orderResult.trackingNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="relative bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 text-center space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Celebration Icon */}
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            Backend Logistics Milestone Generated
          </span>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            Order Successfully Placed!
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Your payment is verified and inventory has been deducted from our warehouse.
          </p>
        </div>

        {/* Tracking & Order Details Card */}
        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 text-left space-y-3">
          <div className="flex justify-between items-center text-xs border-b border-slate-200 pb-2">
            <span className="text-slate-500">Order Reference</span>
            <span className="font-mono font-bold text-slate-900 text-sm">{orderResult.orderId}</span>
          </div>

          <div className="flex justify-between items-center text-xs border-b border-slate-200 pb-2">
            <span className="text-slate-500">Tracking Number</span>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-indigo-600 text-xs">{orderResult.trackingNumber}</span>
              <button
                onClick={handleCopy}
                className="p-1 rounded-md hover:bg-slate-200 text-slate-500 cursor-pointer"
                title="Copy tracking code"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div className="flex justify-between items-center text-xs border-b border-slate-200 pb-2">
            <span className="text-slate-500">Carrier Assigned</span>
            <span className="font-semibold text-slate-800 flex items-center gap-1">
              <Truck className="w-3.5 h-3.5 text-indigo-500" />
              {orderResult.carrier}
            </span>
          </div>

          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-500">Estimated Delivery</span>
            <span className="font-semibold text-slate-800 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-emerald-600" />
              {orderResult.estimatedDelivery}
            </span>
          </div>
        </div>

        {/* Backend Tracking Notice */}
        <div className="bg-indigo-50/70 p-3 rounded-xl border border-indigo-100 text-left flex items-start gap-2.5">
          <Layers className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
          <div className="text-[11px] text-indigo-950">
            <span className="font-bold block">Live Tracking Active:</span>
            Initial checkpoints ("Order Placed", "Payment Verified", "Warehouse Processing") have been recorded in the logistics ledger.
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 pt-2">
          <button
            onClick={() => onTrackOrder(orderResult.trackingNumber)}
            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <Truck className="w-4 h-4" />
            <span>Track This Shipment Live</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={onClose}
            className="w-full py-2.5 text-slate-600 hover:text-slate-900 text-xs font-semibold cursor-pointer"
          >
            Continue Browsing Catalog
          </button>
        </div>

      </div>
    </div>
  );
}
