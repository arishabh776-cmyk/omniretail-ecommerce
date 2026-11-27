// Comprehensive Automated End-to-End Test Suite for OmniRetail Platform
const API_BASE = 'http://localhost:5000/api';

async function runTests() {
  console.log('================================================================');
  console.log('🧪 STARTING COMPREHENSIVE OMNIRETAIL TEST SUITE');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details = '') {
    if (condition) {
      console.log(`✅ PASS: ${testName} ${details ? `(${details})` : ''}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${testName} ${details ? `(${details})` : ''}`);
      failed++;
    }
  }

  try {
    // 1. Health check
    const healthRes = await fetch(`${API_BASE}/health`).then(r => r.json());
    assert(healthRes.status === 'healthy', 'Backend Service Health Check', healthRes.service);

    // 2. Categories check (> 10 items per category requirement)
    const catsRes = await fetch(`${API_BASE}/categories`).then(r => r.json());
    assert(catsRes.success && catsRes.data.length === 6, 'Total Categories Count', `${catsRes.data.length} categories`);

    for (const cat of catsRes.data) {
      assert(cat.product_count >= 12, `Category "${cat.name}" has > 10 items`, `${cat.product_count} items`);
    }

    // 3. Products Catalog total count
    const prodsRes = await fetch(`${API_BASE}/products`).then(r => r.json());
    assert(prodsRes.success && prodsRes.count === 72, 'Catalog Total Count', `${prodsRes.count} products`);

    // 4. Filtering: Category filtering
    const elecRes = await fetch(`${API_BASE}/products?category=electronics`).then(r => r.json());
    assert(elecRes.count === 12 && elecRes.data.every(p => p.category_slug === 'electronics'), 'Filter: Category Electronics', `${elecRes.count} items`);

    const fashRes = await fetch(`${API_BASE}/products?category=fashion`).then(r => r.json());
    assert(fashRes.count === 12 && fashRes.data.every(p => p.category_slug === 'fashion'), 'Filter: Category Fashion', `${fashRes.count} items`);

    // 5. Filtering: Price Range
    const priceRes = await fetch(`${API_BASE}/products?minPrice=50&maxPrice=150`).then(r => r.json());
    const allWithinPrice = priceRes.data.every(p => p.price >= 50 && p.price <= 150);
    assert(priceRes.count > 0 && allWithinPrice, 'Filter: Price Range ($50 - $150)', `${priceRes.count} products in range`);

    // 6. Filtering: In Stock Only
    const inStockRes = await fetch(`${API_BASE}/products?inStock=true`).then(r => r.json());
    const allInStock = inStockRes.data.every(p => p.stock_quantity > 0);
    assert(allInStock, 'Filter: In Stock Only', `${inStockRes.count} in-stock products`);

    // 7. Filtering: Search Keyword
    const searchRes = await fetch(`${API_BASE}/products?search=wireless`).then(r => r.json());
    assert(searchRes.count > 0, 'Filter: Search "wireless"', `${searchRes.count} items matched`);

    // 8. Sorting: Price Low to High
    const sortRes = await fetch(`${API_BASE}/products?sortBy=price_asc`).then(r => r.json());
    let isAscending = true;
    for (let i = 0; i < sortRes.data.length - 1; i++) {
      if (sortRes.data[i].price > sortRes.data[i + 1].price) {
        isAscending = false;
        break;
      }
    }
    assert(isAscending, 'Sorting: Price Low to High', `Lowest: $${sortRes.data[0].price}, Highest: $${sortRes.data[sortRes.data.length - 1].price}`);

    // 9. Admin Authentication: Success
    const adminLoginRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@omniretail.com', password: 'admin123' })
    }).then(r => r.json());

    assert(adminLoginRes.success && adminLoginRes.token, 'Admin Auth: Login Valid Credentials', `Role: ${adminLoginRes.user?.role}`);
    const adminToken = adminLoginRes.token;

    // 10. Admin Authentication: Rejection with bad password
    const badLoginRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@omniretail.com', password: 'wrongpassword' })
    }).then(r => r.json());
    assert(!badLoginRes.success, 'Admin Auth: Reject Bad Credentials');

    // 11. Coupon application
    const couponRes = await fetch(`${API_BASE}/coupons/apply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'WELCOME20', subtotal: 200 })
    }).then(r => r.json());
    assert(couponRes.success && couponRes.data.discount_amount === 40, 'Coupons: Apply WELCOME20', `Saved: $${couponRes.data?.discount_amount}`);

    // 12. Stock Verification: Initial stock
    const testProduct = prodsRes.data.find(p => p.id === 'prod-elec-1');
    const initialStock = testProduct.stock_quantity;

    // 13. Order Placement & Inventory Deduction
    const orderPayload = {
      customer_name: 'Antigravity Test Runner',
      customer_email: 'test.runner@example.com',
      customer_phone: '+1 555-888-9999',
      shipping_address: {
        street: '100 Automated Test Way',
        city: 'Silicon Valley',
        state: 'CA',
        zip: '94025',
        country: 'United States'
      },
      payment_method: 'Credit Card (Simulated)',
      discount_code: 'WELCOME20',
      items: [
        { product_id: 'prod-elec-1', quantity: 2 }
      ]
    };

    const orderRes = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload)
    }).then(r => r.json());

    assert(orderRes.success && orderRes.data.orderId, 'Order Placement: Atomic Checkout', `ID: ${orderRes.data?.orderId}, Tracking: ${orderRes.data?.trackingNumber}`);
    const createdOrderId = orderRes.data.orderId;
    const createdTrackingNum = orderRes.data.trackingNumber;

    // 14. Stock Deduction Verification
    const updatedProduct = await fetch(`${API_BASE}/products/prod-elec-1`).then(r => r.json());
    assert(updatedProduct.data.stock_quantity === initialStock - 2, 'Inventory: Automatic Stock Deduction', `Was: ${initialStock}, Now: ${updatedProduct.data.stock_quantity}`);

    // 15. Public Live Tracking Lookup by Tracking Number
    const trackRes = await fetch(`${API_BASE}/orders/track/${createdTrackingNum}`).then(r => r.json());
    assert(trackRes.success && trackRes.data.id === createdOrderId, 'Logistics Tracking: Public Lookup', `Status: ${trackRes.data?.order_status}, Events: ${trackRes.data?.tracking_events?.length}`);

    // 16. Admin Logistics Control: Advance Status to Shipped
    const statusUpdateRes = await fetch(`${API_BASE}/orders/${createdOrderId}/status`, {
      method: 'PATCH',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        status: 'shipped',
        location: 'Bay Area Air Hub, San Francisco CA',
        notes: 'Handed to carrier line-haul flight 892'
      })
    }).then(r => r.json());
    assert(statusUpdateRes.success && statusUpdateRes.new_status === 'shipped', 'Admin Control: Advance Status to Shipped');

    // 17. Admin Logistics Control: Append Custom Milestone Checkpoint
    const milestoneRes = await fetch(`${API_BASE}/orders/${createdOrderId}/tracking-event`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        status: 'Facility Arrival Scan',
        location: 'San Jose Sorting Terminal #4',
        description: 'Package scanned into automated sorter unit B'
      })
    }).then(r => r.json());
    assert(milestoneRes.success, 'Admin Control: Append Custom Checkpoint', milestoneRes.data?.status);

    // 18. Verify Checkpoints in Customer Live Tracker
    const updatedTrackRes = await fetch(`${API_BASE}/orders/track/${createdTrackingNum}`).then(r => r.json());
    const hasCustomMilestone = updatedTrackRes.data.tracking_events.some(e => e.status === 'Facility Arrival Scan');
    assert(hasCustomMilestone, 'Customer Tracking: Live Milestone Reflected in Timeline', `Total Milestones: ${updatedTrackRes.data.tracking_events.length}`);

    // 19. Inventory Audit Ledger Verification
    const ledgerRes = await fetch(`${API_BASE}/tracking/inventory?search=${createdOrderId}`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    }).then(r => r.json());
    const orderLog = ledgerRes.data.find(l => l.reference_id === createdOrderId);
    assert(orderLog && orderLog.quantity_change === -2, 'Backend Tracking: Inventory Audit Ledger Logged', `Delta: ${orderLog?.quantity_change}, Reference: ${orderLog?.reference_id}`);

    // 20. Retailer Restock Operation & Audit Log
    const restockRes = await fetch(`${API_BASE}/products/prod-elec-1/restock`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify({ quantity: 15, notes: 'Automated warehouse restock test' })
    }).then(r => r.json());
    assert(restockRes.success && restockRes.data.new_stock === updatedProduct.data.stock_quantity + 15, 'Retailer Restock: Added 15 Units', `New Stock: ${restockRes.data?.new_stock}`);

    // 21. Analytics & Executive KPI Aggregation
    const analyticsRes = await fetch(`${API_BASE}/tracking/analytics`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    }).then(r => r.json());
    assert(analyticsRes.success && analyticsRes.data.kpis.total_revenue > 0, 'Analytics: Financial & Inventory KPIs', `Total Revenue: $${analyticsRes.data.kpis.total_revenue.toFixed(2)}`);

  } catch (err) {
    console.error('Fatal Test Suite Error:', err);
    failed++;
  }

  console.log('\n================================================================');
  console.log(`🏁 TEST RESULTS: ${passed} PASSED, ${failed} FAILED (Total: ${passed + failed})`);
  console.log('================================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
