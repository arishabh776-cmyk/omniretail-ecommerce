import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  AlertTriangle, 
  ArrowUpCircle, 
  Trash2, 
  Layers, 
  CheckCircle2, 
  AlertCircle,
  Eye,
  ExternalLink
} from 'lucide-react';
import { api } from '../../api';
import AddProductModal from './AddProductModal';
import RestockModal from './RestockModal';

export default function ProductManagement({
  products = [],
  categories = [],
  onRefreshProducts
}) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [restockProduct, setRestockProduct] = useState(null);

  const filteredProducts = products.filter(p => {
    const matchesCategory = selectedCategory === 'all' || p.category_id === selectedCategory || p.category_slug === selectedCategory;
    const matchesSearch = !search || 
      p.name.toLowerCase().includes(search.toLowerCase()) || 
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.subcategory?.toLowerCase().includes(search.toLowerCase());
    const matchesLowStock = !showLowStockOnly || p.stock_quantity <= p.low_stock_threshold;
    return matchesCategory && matchesSearch && matchesLowStock;
  });

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to remove "${name}" from the retail catalog?`)) {
      try {
        await api.deleteProduct(id);
        onRefreshProducts();
      } catch (err) {
        alert('Failed to delete product');
      }
    }
  };

  const lowStockCount = products.filter(p => p.stock_quantity <= p.low_stock_threshold).length;

  return (
    <div className="space-y-6">
      
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            Inventory & Catalog Management
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage SKU listings, track warehouse stock levels, and execute inbound restocks.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-2 cursor-pointer transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        
        <div className="flex items-center gap-3 flex-1 min-w-[240px]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by product name, SKU, or subcategory..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white font-medium"
          >
            <option value="all">All Categories</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* Low Stock Toggle Button */}
        <button
          onClick={() => setShowLowStockOnly(!showLowStockOnly)}
          className={`px-3 py-2 rounded-xl font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
            showLowStockOnly
              ? 'bg-amber-100 text-amber-900 border border-amber-300'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
          }`}
        >
          <AlertTriangle className={`w-3.5 h-3.5 ${showLowStockOnly ? 'text-amber-600' : 'text-slate-500'}`} />
          <span>Low Stock Alerts</span>
          <span className="bg-amber-500 text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold">
            {lowStockCount}
          </span>
        </button>

      </div>

      {/* Products Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3.5 px-4">Item & SKU</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Retail / Cost</th>
                <th className="py-3.5 px-4">Warehouse Stock</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    No products found matching your current filter.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const isLow = p.stock_quantity <= p.low_stock_threshold && p.stock_quantity > 0;
                  const isOut = p.stock_quantity <= 0;

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.image_url}
                            alt={p.name}
                            className="w-10 h-10 rounded-xl object-cover bg-slate-100 border border-slate-200 shrink-0"
                          />
                          <div>
                            <span className="font-bold text-slate-900 block line-clamp-1 max-w-[200px]">{p.name}</span>
                            <span className="font-mono text-[10px] text-slate-400">{p.sku}</span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span className="bg-slate-100 text-slate-700 font-medium px-2 py-0.5 rounded-md">
                          {p.category_name || 'Category'}
                        </span>
                        <span className="text-[10px] text-slate-400 block mt-0.5">{p.subcategory}</span>
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-900 block">${p.price.toFixed(2)}</span>
                        <span className="text-[10px] text-slate-400">Cost: ${p.cost_price?.toFixed(2) || (p.price * 0.6).toFixed(2)}</span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between max-w-[120px]">
                            <span className={`font-mono font-bold ${isOut ? 'text-rose-600' : isLow ? 'text-amber-600' : 'text-slate-800'}`}>
                              {p.stock_quantity} units
                            </span>
                            <span className="text-[10px] text-slate-400">Thresh: {p.low_stock_threshold}</span>
                          </div>
                          <div className="w-24 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${isOut ? 'bg-rose-500' : isLow ? 'bg-amber-500' : 'bg-emerald-500'}`}
                              style={{ width: `${Math.min(100, Math.max(8, (p.stock_quantity / 40) * 100))}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        {isOut ? (
                          <span className="bg-rose-50 text-rose-700 font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 text-[11px] border border-rose-200">
                            <AlertCircle className="w-3 h-3 text-rose-500" />
                            Out of Stock
                          </span>
                        ) : isLow ? (
                          <span className="bg-amber-50 text-amber-800 font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 text-[11px] border border-amber-200">
                            <AlertTriangle className="w-3 h-3 text-amber-500" />
                            Low Stock Alert
                          </span>
                        ) : (
                          <span className="bg-emerald-50 text-emerald-700 font-semibold px-2 py-0.5 rounded-full inline-flex items-center gap-1 text-[11px] border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                            In Stock
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setRestockProduct(p)}
                            className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold rounded-lg border border-emerald-200 flex items-center gap-1 transition-colors cursor-pointer text-[11px]"
                            title="Restock units and create audit log"
                          >
                            <ArrowUpCircle className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Restock</span>
                          </button>

                          <button
                            onClick={() => handleDelete(p.id, p.name)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete product"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        categories={categories}
        onProductCreated={onRefreshProducts}
      />

      {/* Restock Modal */}
      <RestockModal
        isOpen={!!restockProduct}
        product={restockProduct}
        onClose={() => setRestockProduct(null)}
        onRestockComplete={onRefreshProducts}
      />

    </div>
  );
}
