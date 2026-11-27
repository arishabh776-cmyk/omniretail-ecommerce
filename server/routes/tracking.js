import express from 'express';
import db from '../db.js';

const router = express.Router();

// GET inventory movement ledger (Backend Tracking)
router.get('/inventory', (req, res) => {
  try {
    const { change_type, search, limit = 100 } = req.query;

    let query = `
      SELECT il.*, p.image_url, p.stock_quantity as current_stock
      FROM inventory_logs il
      LEFT JOIN products p ON il.product_id = p.id
      WHERE 1=1
    `;
    const params = [];

    if (change_type && change_type !== 'all') {
      query += ` AND il.change_type = ?`;
      params.push(change_type);
    }

    if (search) {
      query += ` AND (il.product_name LIKE ? OR il.sku LIKE ? OR il.reference_id LIKE ? OR il.notes LIKE ?)`;
      const searchParam = `%${search}%`;
      params.push(searchParam, searchParam, searchParam, searchParam);
    }

    query += ` ORDER BY il.timestamp DESC LIMIT ?`;
    params.push(parseInt(limit));

    const logs = db.prepare(query).all(...params);

    // Summary stats
    const stats = db.prepare(`
      SELECT 
        COUNT(*) as total_events,
        SUM(CASE WHEN change_type = 'order_sale' THEN ABS(quantity_change) ELSE 0 END) as total_units_sold,
        SUM(CASE WHEN change_type = 'manual_restock' THEN quantity_change ELSE 0 END) as total_units_restocked
      FROM inventory_logs
    `).get();

    res.json({
      success: true,
      stats,
      count: logs.length,
      data: logs
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET store & admin activity stream (Backend Tracking)
router.get('/activities', (req, res) => {
  try {
    const { event_type, search, actor_type, limit = 100 } = req.query;

    let query = `SELECT * FROM activity_logs WHERE 1=1`;
    const params = [];

    // Filter by Event Type or Group
    if (event_type && event_type !== 'all' && event_type !== 'undefined') {
      if (event_type === 'admin_sessions') {
        query += ` AND event_type IN ('ADMIN_LOGIN', 'ADMIN_LOGOUT', 'ADMIN_LOGIN_FAILED')`;
      } else if (event_type === 'logistics') {
        query += ` AND event_type IN ('STATUS_UPDATED', 'TRACKING_EVENT_ADDED')`;
      } else if (event_type === 'inventory') {
        query += ` AND event_type IN ('STOCK_RESTOCKED', 'INVENTORY_ADJUSTED')`;
      } else if (event_type === 'catalog') {
        query += ` AND event_type IN ('PRODUCT_ADDED', 'PRODUCT_EDITED', 'PRODUCT_DELETED')`;
      } else {
        query += ` AND event_type = ?`;
        params.push(event_type);
      }
    }

    // Filter by Actor Type
    if (actor_type === 'admin') {
      query += ` AND (actor LIKE 'Admin%' OR event_type LIKE 'ADMIN_%')`;
    } else if (actor_type === 'customer') {
      query += ` AND actor LIKE 'Customer%'`;
    }

    // Search query across actor, description, event_type, or metadata
    if (search && search.trim() && search !== 'undefined' && search !== 'null') {
      const searchParam = `%${search.trim()}%`;
      query += ` AND (actor LIKE ? OR description LIKE ? OR event_type LIKE ? OR metadata LIKE ?)`;
      params.push(searchParam, searchParam, searchParam, searchParam);
    }

    query += ` ORDER BY timestamp DESC LIMIT ?`;
    params.push(parseInt(limit));

    const activities = db.prepare(query).all(...params);

    const formatted = activities.map(act => ({
      ...act,
      metadata: act.metadata ? (typeof act.metadata === 'string' ? JSON.parse(act.metadata) : act.metadata) : null
    }));

    // Summary Statistics for Admin Dashboard
    const stats = db.prepare(`
      SELECT 
        COUNT(*) as total_events,
        SUM(CASE WHEN event_type = 'ADMIN_LOGIN' THEN 1 ELSE 0 END) as total_admin_logins,
        SUM(CASE WHEN actor LIKE 'Admin%' OR event_type LIKE 'ADMIN_%' THEN 1 ELSE 0 END) as total_admin_actions,
        SUM(CASE WHEN event_type IN ('STATUS_UPDATED', 'TRACKING_EVENT_ADDED') THEN 1 ELSE 0 END) as total_logistics_dispatches,
        SUM(CASE WHEN event_type = 'STOCK_RESTOCKED' THEN 1 ELSE 0 END) as total_restocks,
        SUM(CASE WHEN event_type IN ('PRODUCT_ADDED', 'PRODUCT_EDITED', 'PRODUCT_DELETED') THEN 1 ELSE 0 END) as total_catalog_changes,
        SUM(CASE WHEN event_type = 'ORDER_PLACED' THEN 1 ELSE 0 END) as total_customer_orders
      FROM activity_logs
    `).get();

    res.json({
      success: true,
      stats: {
        total_events: stats.total_events || 0,
        total_admin_logins: stats.total_admin_logins || 0,
        total_admin_actions: stats.total_admin_actions || 0,
        total_logistics_dispatches: stats.total_logistics_dispatches || 0,
        total_restocks: stats.total_restocks || 0,
        total_catalog_changes: stats.total_catalog_changes || 0,
        total_customer_orders: stats.total_customer_orders || 0
      },
      count: formatted.length,
      data: formatted
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET complete analytics & executive KPI dashboard
router.get('/analytics', (req, res) => {
  try {
    // 1. Core KPIs
    const financialKpis = db.prepare(`
      SELECT 
        COALESCE(SUM(total_amount), 0) as total_revenue,
        COUNT(id) as total_orders,
        COALESCE(AVG(total_amount), 0) as average_order_value
      FROM orders
      WHERE order_status != 'cancelled'
    `).get();

    const productKpis = db.prepare(`
      SELECT 
        COUNT(id) as total_products,
        SUM(CASE WHEN stock_quantity <= low_stock_threshold AND stock_quantity > 0 THEN 1 ELSE 0 END) as low_stock_count,
        SUM(CASE WHEN stock_quantity <= 0 THEN 1 ELSE 0 END) as out_of_stock_count,
        SUM(stock_quantity) as total_inventory_units
      FROM products
    `).get();

    const unitsSoldKpi = db.prepare(`
      SELECT COALESCE(SUM(oi.quantity), 0) as units_sold
      FROM order_items oi
      JOIN orders o ON oi.order_id = o.id
      WHERE o.order_status != 'cancelled'
    `).get();

    // 2. Revenue & Sales by Category
    const revenueByCategory = db.prepare(`
      SELECT 
        COALESCE(c.name, 'Uncategorized') as category_name,
        COALESCE(c.slug, 'other') as category_slug,
        COUNT(oi.id) as items_ordered,
        COALESCE(SUM(oi.total_price), 0) as total_revenue
      FROM categories c
      LEFT JOIN products p ON c.id = p.category_id
      LEFT JOIN order_items oi ON p.id = oi.product_id
      LEFT JOIN orders o ON oi.order_id = o.id AND o.order_status != 'cancelled'
      GROUP BY c.id
      ORDER BY total_revenue DESC
    `).all();

    // 3. Orders by Status
    const ordersByStatus = db.prepare(`
      SELECT order_status, COUNT(id) as count
      FROM orders
      GROUP BY order_status
    `).all();

    // 4. Top Selling Products
    const topProducts = db.prepare(`
      SELECT 
        p.id, p.name, p.sku, p.price, p.image_url, p.stock_quantity,
        c.name as category_name,
        COALESCE(SUM(oi.quantity), 0) as total_sold,
        COALESCE(SUM(oi.total_price), 0) as total_sales_volume
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN order_items oi ON p.id = oi.product_id
      LEFT JOIN orders o ON oi.order_id = o.id AND o.order_status != 'cancelled'
      GROUP BY p.id
      ORDER BY total_sold DESC
      LIMIT 5
    `).all();

    // 5. Recent 5 Orders
    const recentOrders = db.prepare(`
      SELECT id, customer_name, customer_email, total_amount, order_status, carrier, tracking_number, created_at
      FROM orders
      ORDER BY created_at DESC
      LIMIT 5
    `).all();

    res.json({
      success: true,
      data: {
        kpis: {
          total_revenue: financialKpis.total_revenue,
          total_orders: financialKpis.total_orders,
          average_order_value: Math.round(financialKpis.average_order_value * 100) / 100,
          total_products: productKpis.total_products,
          units_sold: unitsSoldKpi.units_sold,
          low_stock_count: productKpis.low_stock_count,
          out_of_stock_count: productKpis.out_of_stock_count,
          total_inventory_units: productKpis.total_inventory_units
        },
        revenue_by_category: revenueByCategory,
        orders_by_status: ordersByStatus,
        top_products: topProducts,
        recent_orders: recentOrders
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
