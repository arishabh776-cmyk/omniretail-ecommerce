import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import HeroBanner from './components/HeroBanner';
import StorefrontCatalog from './components/StorefrontCatalog';
import ProductDetailModal from './components/ProductDetailModal';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import OrderSuccessModal from './components/OrderSuccessModal';
import OrderTrackerView from './components/OrderTrackerView';
import WishlistDrawer from './components/WishlistDrawer';
import RetailerPortal from './components/retailer/RetailerPortal';
import AdminLoginModal from './components/retailer/AdminLoginModal';
import Footer from './components/Footer';
import { api } from './api';
import { Check, ShoppingBag, Heart, AlertCircle, ShieldCheck } from 'lucide-react';

export default function App() {
  // Main Data States
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Storefront Filter States
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [pricePreset, setPricePreset] = useState('all');

  // Active View Mode: 'shop' | 'tracking' | 'retailer'
  const [activeView, setActiveView] = useState('shop');
  const [activeTrackingCode, setActiveTrackingCode] = useState('');

  // Admin Authentication State
  const [adminUser, setAdminUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('omni_admin_user');
      const savedToken = localStorage.getItem('omni_admin_token');
      return (savedUser && savedToken) ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);

  // Cart & Wishlist (Persisted in localStorage)
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('omni_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem('omni_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState(null);

  // Modals
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [orderSuccessResult, setOrderSuccessResult] = useState(null);

  // Toast notification
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message, type = 'success') => {
    setToastMessage({ message, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Sync cart and wishlist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('omni_cart', JSON.stringify(cart));
    } catch (e) {
      console.error(e);
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('omni_wishlist', JSON.stringify(wishlist));
    } catch (e) {
      console.error(e);
    }
  }, [wishlist]);

  // Load products with all active filter constraints
  const loadData = async () => {
    setLoading(true);
    try {
      const filterParams = {};
      if (selectedCategory && selectedCategory !== 'all') filterParams.category = selectedCategory;
      if (searchQuery && searchQuery.trim()) filterParams.search = searchQuery.trim();
      if (sortBy) filterParams.sortBy = sortBy;
      if (inStockOnly) filterParams.inStock = 'true';
      if (minPrice !== '' && minPrice !== null && minPrice !== undefined) filterParams.minPrice = minPrice;
      if (maxPrice !== '' && maxPrice !== null && maxPrice !== undefined) filterParams.maxPrice = maxPrice;

      const [prodsRes, catsRes, ordsRes] = await Promise.all([
        api.getProducts(filterParams),
        api.getCategories(),
        api.getOrders()
      ]);

      if (prodsRes.success) setProducts(prodsRes.data);
      if (catsRes.success) setCategories(catsRes.data);
      if (ordsRes.success) setOrders(ordsRes.data);
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedCategory, searchQuery, sortBy, inStockOnly, minPrice, maxPrice]);

  // Category & Filter Handlers
  const handleSelectCategory = (slug) => {
    setSelectedCategory(slug);
    setSearchQuery('');
    setMinPrice('');
    setMaxPrice('');
    setPricePreset('all');
    setInStockOnly(false);
    if (activeView !== 'shop') setActiveView('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchChange = (query) => {
    setSearchQuery(query);
    if (query && query.trim()) {
      if (selectedCategory !== 'all') {
        setSelectedCategory('all');
      }
      if (pricePreset !== 'all' || minPrice || maxPrice) {
        setMinPrice('');
        setMaxPrice('');
        setPricePreset('all');
      }
    }
    if (activeView !== 'shop') setActiveView('shop');
  };

  const handleClearSearch = () => {
    setSearchQuery('');
  };

  const handleSetPriceRange = (min, max, presetId) => {
    setMinPrice(min);
    setMaxPrice(max);
    setPricePreset(presetId);
  };

  const handleResetAllFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setMinPrice('');
    setMaxPrice('');
    setPricePreset('all');
    setInStockOnly(false);
    setSortBy('featured');
    showToast('All search and price filters cleared');
  };

  // Admin Auth Handlers
  const handleAdminLoginSuccess = (user) => {
    setAdminUser(user);
    setActiveView('retailer');
    showToast(`Welcome back, ${user.name}! Admin Tracking active.`);
  };

  const handleAdminLogout = async () => {
    try {
      await api.logout();
    } catch (e) {}
    localStorage.removeItem('omni_admin_token');
    localStorage.removeItem('omni_admin_user');
    setAdminUser(null);
    setActiveView('shop');
    showToast('Admin session logged out successfully.');
  };

  // Cart Operations
  const handleAddToCart = (product, quantityToAdd = 1) => {
    if (product.stock_quantity <= 0) {
      showToast(`"${product.name}" is currently out of stock.`, 'error');
      return;
    }

    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);
      if (existingItem) {
        const nextQty = existingItem.quantity + quantityToAdd;
        if (nextQty > product.stock_quantity) {
          showToast(`Cannot add more: only ${product.stock_quantity} units available in stock.`, 'error');
          return prevCart.map(item =>
            item.id === product.id ? { ...item, quantity: product.stock_quantity } : item
          );
        }
        showToast(`Updated quantity in cart (${nextQty} units)`);
        return prevCart.map(item =>
          item.id === product.id ? { ...item, quantity: nextQty } : item
        );
      } else {
        const initialQty = Math.min(quantityToAdd, product.stock_quantity);
        showToast(`Added "${product.name}" to cart!`);
        return [...prevCart, {
          id: product.id,
          name: product.name,
          sku: product.sku,
          price: product.price,
          image_url: product.image_url,
          stock_quantity: product.stock_quantity,
          quantity: initialQty
        }];
      }
    });
  };

  const handleUpdateCartQuantity = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const next = item.quantity + delta;
        if (next < 1) return item;
        if (next > item.stock_quantity) {
          showToast(`Maximum available stock reached (${item.stock_quantity} units)`, 'error');
          return item;
        }
        return { ...item, quantity: next };
      }
      return item;
    }));
  };

  const handleRemoveCartItem = (id) => {
    setCart(prev => prev.filter(item => item.id !== id));
    showToast('Item removed from cart');
  };

  // Wishlist Operations
  const handleToggleWishlist = (productId) => {
    setWishlist(prev => {
      if (prev.includes(productId)) {
        showToast('Removed from wishlist');
        return prev.filter(id => id !== productId);
      } else {
        showToast('Saved to wishlist! ❤️');
        return [...prev, productId];
      }
    });
  };

  // Order Placement Success
  const handleOrderSuccess = (orderResult) => {
    setIsCheckoutOpen(false);
    setIsCartOpen(false);
    setCart([]);
    setAppliedCoupon(null);
    setOrderSuccessResult(orderResult);
    // Reload products and orders so stock updates immediately reflect
    loadData();
  };

  // Tracker navigation
  const handleOpenTracker = (code = '') => {
    setActiveTrackingCode(code);
    setActiveView('tracking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col selection:bg-indigo-500 selection:text-white">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 duration-200">
          <div className={`px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 text-xs font-bold text-white ${
            toastMessage.type === 'error' ? 'bg-rose-600' : 'bg-slate-900'
          }`}>
            {toastMessage.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-200" />
            ) : (
              <Check className="w-4 h-4 text-emerald-400" />
            )}
            <span>{toastMessage.message}</span>
          </div>
        </div>
      )}

      {/* Navigation */}
      <Navbar
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        cartCount={cartItemCount}
        cartTotal={cartTotal}
        onOpenCart={() => setIsCartOpen(true)}
        wishlistCount={wishlist.length}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        activeView={activeView}
        onToggleView={(view) => {
          if (view === 'retailer' && !adminUser) {
            setIsAdminLoginOpen(true);
            return;
          }
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenTracker={() => handleOpenTracker()}
        adminUser={adminUser}
        onOpenAdminLogin={() => setIsAdminLoginOpen(true)}
        onAdminLogout={handleAdminLogout}
      />

      {/* Main Body depending on activeView */}
      <main className="flex-1">
        {activeView === 'shop' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            {/* Hero Banner only when on all categories and no active search */}
            {selectedCategory === 'all' && !searchQuery && (
              <HeroBanner
                onSelectCategory={handleSelectCategory}
                onOpenTracker={() => handleOpenTracker()}
              />
            )}

            {/* Catalog */}
            <StorefrontCatalog
              products={products}
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={handleSelectCategory}
              searchQuery={searchQuery}
              onClearSearch={handleClearSearch}
              sortBy={sortBy}
              onSortChange={setSortBy}
              inStockOnly={inStockOnly}
              onToggleInStockOnly={setInStockOnly}
              minPrice={minPrice}
              maxPrice={maxPrice}
              pricePreset={pricePreset}
              onSetPriceRange={handleSetPriceRange}
              onResetAllFilters={handleResetAllFilters}
              onAddToCart={handleAddToCart}
              onQuickView={setQuickViewProduct}
              wishlistIds={wishlist}
              onToggleWishlist={handleToggleWishlist}
            />
          </div>
        )}

        {activeView === 'tracking' && (
          <OrderTrackerView
            initialTrackingCode={activeTrackingCode}
            onBackToShop={() => setActiveView('shop')}
          />
        )}

        {activeView === 'retailer' && (
          <RetailerPortal
            products={products}
            categories={categories}
            orders={orders}
            onRefreshProducts={loadData}
            onRefreshOrders={loadData}
            onBackToShop={() => setActiveView('shop')}
            onOpenOrderInTracker={handleOpenTracker}
            adminUser={adminUser}
            onAdminLogout={handleAdminLogout}
          />
        )}
      </main>

      {/* Footer */}
      <Footer
        onSelectCategory={handleSelectCategory}
        onOpenTracker={() => handleOpenTracker()}
        onToggleView={(view) => {
          if (view === 'retailer' && !adminUser) {
            setIsAdminLoginOpen(true);
            return;
          }
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Admin Login Modal Gate */}
      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        onLoginSuccess={handleAdminLoginSuccess}
      />

      {/* Modals & Slideouts */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        appliedCoupon={appliedCoupon}
        onApplyCoupon={setAppliedCoupon}
        onRemoveCoupon={() => setAppliedCoupon(null)}
        onProceedCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        wishlistIds={wishlist}
        products={products}
        onAddToCart={handleAddToCart}
        onRemoveFromWishlist={handleToggleWishlist}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cart}
        appliedCoupon={appliedCoupon}
        onOrderSuccess={handleOrderSuccess}
      />

      <OrderSuccessModal
        orderResult={orderSuccessResult}
        onClose={() => setOrderSuccessResult(null)}
        onTrackOrder={(trkCode) => {
          setOrderSuccessResult(null);
          handleOpenTracker(trkCode);
        }}
      />

      {quickViewProduct && (
        <ProductDetailModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          onAddToCart={handleAddToCart}
          isWishlisted={wishlist.includes(quickViewProduct.id)}
          onToggleWishlist={handleToggleWishlist}
        />
      )}

    </div>
  );
}
