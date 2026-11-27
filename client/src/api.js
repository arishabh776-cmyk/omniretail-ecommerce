const API_BASE = '/api';

function getAuthHeader() {
  const token = localStorage.getItem('omni_admin_token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

function buildQueryString(params = {}) {
  const clean = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '' && value !== 'undefined' && value !== 'null') {
      clean[key] = value;
    }
  }
  const qs = new URLSearchParams(clean).toString();
  return qs ? `?${qs}` : '';
}

export const api = {
  // Authentication
  async login(email, password) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return res.json();
  },

  async logout() {
    try {
      const res = await fetch(`${API_BASE}/auth/logout`, {
        method: 'POST',
        headers: { ...getAuthHeader() }
      });
      return res.json();
    } catch {
      return { success: true };
    }
  },

  async getMe() {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { ...getAuthHeader() }
    });
    return res.json();
  },

  // Products
  async getProducts(params = {}) {
    const res = await fetch(`${API_BASE}/products${buildQueryString(params)}`);
    return res.json();
  },

  async getProductById(id) {
    const res = await fetch(`${API_BASE}/products/${id}`);
    return res.json();
  },

  async getLowStockAlerts() {
    const res = await fetch(`${API_BASE}/products/alerts/low-stock`, {
      headers: { ...getAuthHeader() }
    });
    return res.json();
  },

  async createProduct(productData) {
    const res = await fetch(`${API_BASE}/products`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify(productData)
    });
    return res.json();
  },

  async updateProduct(id, productData) {
    const res = await fetch(`${API_BASE}/products/${id}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify(productData)
    });
    return res.json();
  },

  async deleteProduct(id) {
    const res = await fetch(`${API_BASE}/products/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() }
    });
    return res.json();
  },

  async restockProduct(id, quantity, notes = '') {
    const res = await fetch(`${API_BASE}/products/${id}/restock`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify({ quantity, notes })
    });
    return res.json();
  },

  // Categories
  async getCategories() {
    const res = await fetch(`${API_BASE}/categories`);
    return res.json();
  },

  async createCategory(categoryData) {
    const res = await fetch(`${API_BASE}/categories`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify(categoryData)
    });
    return res.json();
  },

  // Orders & Tracking
  async placeOrder(orderData) {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    });
    return res.json();
  },

  async getOrders(params = {}) {
    const res = await fetch(`${API_BASE}/orders${buildQueryString(params)}`, {
      headers: { ...getAuthHeader() }
    });
    return res.json();
  },

  async getOrderById(id) {
    const res = await fetch(`${API_BASE}/orders/${id}`);
    return res.json();
  },

  async trackOrder(identifier) {
    const res = await fetch(`${API_BASE}/orders/track/${encodeURIComponent(identifier)}`);
    return res.json();
  },

  async updateOrderStatus(id, status, location = '', notes = '') {
    const res = await fetch(`${API_BASE}/orders/${id}/status`, {
      method: 'PATCH',
      headers: { 
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify({ status, location, notes })
    });
    return res.json();
  },

  async addTrackingEvent(id, eventData) {
    const res = await fetch(`${API_BASE}/orders/${id}/tracking-event`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify(eventData)
    });
    return res.json();
  },

  // Backend Tracking & Analytics
  async getInventoryLogs(params = {}) {
    const res = await fetch(`${API_BASE}/tracking/inventory${buildQueryString(params)}`, {
      headers: { ...getAuthHeader() }
    });
    return res.json();
  },

  async getActivityLogs(params = {}) {
    const res = await fetch(`${API_BASE}/tracking/activities${buildQueryString(params)}`, {
      headers: { ...getAuthHeader() }
    });
    return res.json();
  },

  async getAnalytics() {
    const res = await fetch(`${API_BASE}/tracking/analytics`, {
      headers: { ...getAuthHeader() }
    });
    return res.json();
  },

  // Coupons
  async applyCoupon(code, subtotal) {
    const res = await fetch(`${API_BASE}/coupons/apply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, subtotal })
    });
    return res.json();
  }
};
