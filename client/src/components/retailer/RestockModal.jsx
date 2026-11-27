import React, { useState } from 'react';
import { X, Layers, Plus, AlertCircle, ArrowUpCircle } from 'lucide-react';
import { api } from '../../api';

export default function RestockModal({
  isOpen,
  onClose,
  product,
  onRestockComplete
}) {
  const [quantity, setQuantity] = useState(25);
  const [notes, setNotes] = useState('Inbound batch intake from vendor');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !product) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await api.restockProduct(product.id, quantity, notes);
      if (res.success) {
        onRestockComplete(res.data);
        onClose();
      } else {
        setError(res.error || 'Failed to restock item');
      }
    } catch (err) {
      setError('Network error restocking item');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="relative bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
              <ArrowUpCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Restock Warehouse Units</h2>
              <span className="text-xs text-slate-500">Auto-Generates Backend Inventory Ledger Audit</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center gap-3">
            <img src={product.image_url} alt={product.name} className="w-12 h-12 rounded-xl object-cover bg-white" />
            <div>
              <span className="font-bold text-slate-900 block line-clamp-1">{product.name}</span>
              <span className="text-slate-500 font-mono text-[10px]">SKU: {product.sku}</span>
              <span className="text-emerald-700 font-semibold block text-[11px] mt-0.5">
                Current Stock: {product.stock_quantity} units
              </span>
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Number of Units to Add *</label>
            <input
              type="number"
              min="1"
              required
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:border-indigo-500 outline-none font-bold text-sm"
            />
            <span className="text-[11px] text-slate-500 mt-1 block">
              Stock after restock will be: <strong className="text-indigo-600 font-mono">{product.stock_quantity + (quantity || 0)} units</strong>
            </span>
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Restock Reason / PO Reference</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. PO-8921 Inbound manufacturer shipment"
              className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:border-indigo-500 outline-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-600 hover:text-slate-800 font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || quantity <= 0}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Updating Ledger...' : `Confirm +${quantity} Units`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
