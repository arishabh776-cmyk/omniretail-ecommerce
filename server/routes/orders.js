import express from 'express';
import db from '../db.js';
import { getAdminFromToken } from './auth.js';

const router = express.Router();

// Helper: Carrier list
const CARRIERS = [
  'FedEx Express Priority',
  'DHL Worldwide Logistics',
  'UPS Next Day Air',
  'BlueDart Logistics'
];

// Helper: Generate tracking number
function generateTrackingNumber(carrier) {
  const prefix = carrier.includes('FedEx') ? 'FX' : carrier.includes('DHL') ? 'DHL' : carrier.includes('UPS') ? 'UPS' : 'TRK';
  const randomNum = Math.floor(10000000 + Math.random() * 90000000);
  return `TRK-${prefix}-${randomNum}`;
}

// POST place new order
router.post('/', (req, res) => {
  const {
    customer_name,
    customer_email,
    customer_phone,
    shipping_address,
    payment_method,
    items,
    discount_code
  } = req.body;

  if (!customer_name || !customer_email || !items || !items.length) {
    return res.status(400).json({ success: false, error: 'Customer details and items are required' });
  }

  // Run everything inside an atomic transaction
  const executeOrder = db.transaction(() => {
    // 1. Verify stock for all items
    let subtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const product = db.prepare('SELECT * FROM products WHERE id = ?').get(item.product_id);
      if (!product) {
        throw new Error(`Product ${item.product_id} no longer exists in catalog`);
      }
      if (product.stock_quantity < item.quantity) {
        throw new Error(`Insufficient stock for "${product.name}". Only ${product.stock_quantity} available.`);
      }

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      validatedItems.push({
        product,
        quantity: item.quantity,
        unit_price: product.price,
        total_price: itemTotal
      });
    }

    // 2. Calculate discounts
    let discount = 0;
    if (discount_code) {
      const coupon = db.prepare('SELECT * FROM coupons WHERE code = ? AND active = 1').get(discount_code.trim().toUpperCase());
      if (coupon && subtotal >= coupon.min_spend) {
        if (coupon.discount_percent) {
          discount = (subtotal * coupon.discount_percent) / 100;
        } else if (coupon.discount_amount) {
          discount = Math.min(coupon.discount_amount, subtotal);
        }
      }
    }

    // 3. Calculate shipping & tax
    const shippingFee = subtotal > 150 ? 0 : 15.00;
    const taxableAmount = Math.max(0, subtotal - discount);
    const tax = Math.round(taxableAmount * 0.08 * 100) / 100; // 8% tax
    const totalAmount = Math.round((taxableAmount + shippingFee + tax) * 100) / 100;

    // 4. Generate Order ID and Tracking
    const orderId = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;
    const carrier = CARRIERS[Math.floor(Math.random() * CARRIERS.length)];
    const trackingNumber = generateTrackingNumber(carrier);
    
    // Estimate delivery: 3 days from now
    const estDeliveryDate = new Date();
    estDeliveryDate.setDate(estDeliveryDate.getDate() + 3);
    const estimatedDelivery = estDeliveryDate.toLocaleDateString('en-US', {
      weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
    });

    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    // 5. Insert order
    db.prepare(`
      INSERT INTO orders (
        id, customer_name, customer_email, customer_phone, shipping_address,
        subtotal, discount, discount_code, shipping_fee, tax, total_amount,
        payment_method, payment_status, order_status, carrier, tracking_number,
        estimated_delivery, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      orderId,
      customer_name,
      customer_email,
      customer_phone || '',
      typeof shipping_address === 'object' ? JSON.stringify(shipping_address) : shipping_address,
      subtotal,
      discount,
      discount_code || null,
      shippingFee,
      tax,
      totalAmount,
      payment_method || 'Credit Card',
      'paid',
      'placed',
      carrier,
      trackingNumber,
      estimatedDelivery,
      now,
      now
    );

    // 6. Insert Order Items & Deduct Inventory with Backend Tracking
    const insertItem = db.prepare(`
      INSERT INTO order_items (
        id, order_id, product_id, product_name, product_sku, product_image,
        category_id, unit_price, quantity, total_price
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const updateStock = db.prepare(`
      UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?
    `);

    const insertInventoryLog = db.prepare(`
      INSERT INTO inventory_logs (
        id, product_id, product_name, sku, change_type, quantity_change,
        quantity_after, reference_id, notes, timestamp
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const vItem of validatedItems) {
      const itemId = `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
      insertItem.run(
        itemId,
        orderId,
        vItem.product.id,
        vItem.product.name,
        vItem.product.sku,
        vItem.product.image_url,
        vItem.product.category_id,
        vItem.unit_price,
        vItem.quantity,
        vItem.total_price
      );

      // Deduct stock
      updateStock.run(vItem.quantity, vItem.product.id);
      const newStock = vItem.product.stock_quantity - vItem.quantity;

      // Backend Tracking: Log stock deduction
      insertInventoryLog.run(
        `inv-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        vItem.product.id,
        vItem.product.name,
        vItem.product.sku,
        'order_sale',
        -vItem.quantity,
        newStock,
        orderId,
        `Deducted ${vItem.quantity} units for Order #${orderId}`,
        now
      );
    }

    // 7. Backend Tracking: Generate Initial Logistics Milestones
    const insertTrackingEvent = db.prepare(`
      INSERT INTO order_tracking_events (
        id, order_id, status, location, timestamp, description, completed
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    insertTrackingEvent.run(
      `evt-${Date.now()}-1`,
      orderId,
      'Order Placed',
      'Online Store Checkout',
      now,
      'Order confirmed and recorded in system.',
      1
    );

    insertTrackingEvent.run(
      `evt-${Date.now()}-2`,
      orderId,
      'Payment Verified',
      'Secure Payment Gateway',
      now,
      `Payment of $${totalAmount.toFixed(2)} settled via ${payment_method || 'Credit Card'}.`,
      1
    );

    insertTrackingEvent.run(
      `evt-${Date.now()}-3`,
      orderId,
      'Warehouse Processing',
      'National Distribution Center',
      now,
      `Order queued for pick & pack. Assigned carrier: ${carrier}.`,
      1
    );

    // 8. Backend Tracking: System Activity Log
    db.prepare(`
      INSERT INTO activity_logs (id, event_type, actor, description, metadata, timestamp)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      `act-${Date.now()}`,
      'ORDER_PLACED',
      `Customer: ${customer_name}`,
      `New order ${orderId} placed for $${totalAmount.toFixed(2)} (${items.length} items)`,
      JSON.stringify({ orderId, trackingNumber, totalAmount, customer_email }),
      now
    );

    return {
      orderId,
      trackingNumber,
      carrier,
      estimatedDelivery,
      totalAmount,
      subtotal,
      discount,
      shippingFee,
      tax
    };
  });

  try {
    const result = executeOrder();
    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      data: result
    });
  } catch (error) {
    console.error('Order creation error:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// GET all orders (with search and status filter)
router.get('/', (req, res) => {
  try {
    const { search, status } = req.query;
    let query = `
      SELECT o.*, 
        COUNT(oi.id) as total_items,
        GROUP_CONCAT(oi.product_name, ', ') as items_summary
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ` AND (o.id LIKE ? OR o.tracking_number LIKE ? OR o.customer_name LIKE ? OR o.customer_email LIKE ?)`;
      const searchParam = `%${search}%`;
      params.push(searchParam, searchParam, searchParam, searchParam);
    }

    if (status && status !== 'all') {
      query += ` AND o.order_status = ?`;
      params.push(status);
    }

    query += ` GROUP BY o.id ORDER BY o.created_at DESC`;

    const orders = db.prepare(query).all(...params);

    const formatted = orders.map(ord => ({
      ...ord,
      shipping_address: typeof ord.shipping_address === 'string' ? JSON.parse(ord.shipping_address) : ord.shipping_address
    }));

    res.json({ success: true, count: formatted.length, data: formatted });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET order by Tracking Number or ID (Public / Customer Live Tracking lookup)
router.get('/track/:identifier', (req, res) => {
  try {
    const { identifier } = req.params;
    const cleanId = identifier.trim();

    const order = db.prepare(`
      SELECT * FROM orders
      WHERE id = ? OR tracking_number = ?
    `).get(cleanId, cleanId);

    if (!order) {
      return res.status(404).json({
        success: false,
        error: `No tracking record found for "${identifier}". Please check your Order ID or Tracking Number.`
      });
    }

    // Get order items
    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);

    // Get tracking checkpoints in chronological order
    const trackingEvents = db.prepare(`
      SELECT * FROM order_tracking_events
      WHERE order_id = ?
      ORDER BY timestamp ASC
    `).all(order.id);

    // Define standard tracking stages for progress bar
    const stages = ['placed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];
    const currentStageIndex = stages.indexOf(order.order_status);

    res.json({
      success: true,
      data: {
        ...order,
        shipping_address: typeof order.shipping_address === 'string' ? JSON.parse(order.shipping_address) : order.shipping_address,
        items,
        tracking_events: trackingEvents,
        current_stage_index: currentStageIndex !== -1 ? currentStageIndex : 0,
        is_completed: order.order_status === 'delivered',
        is_cancelled: order.order_status === 'cancelled'
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET order by ID (Internal / Admin)
router.get('/:id', (req, res) => {
  try {
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
    const trackingEvents = db.prepare('SELECT * FROM order_tracking_events WHERE order_id = ? ORDER BY timestamp ASC').all(order.id);

    res.json({
      success: true,
      data: {
        ...order,
        shipping_address: typeof order.shipping_address === 'string' ? JSON.parse(order.shipping_address) : order.shipping_address,
        items,
        tracking_events: trackingEvents
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PATCH update order status (Retailer fulfillment & logistics advance)
router.patch('/:id/status', (req, res) => {
  try {
    const { id } = req.params;
    const { status, location, notes } = req.body;

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    const updateTransaction = db.transaction(() => {
      // 1. Update order status
      db.prepare('UPDATE orders SET order_status = ?, updated_at = ? WHERE id = ?').run(status, now, id);

      // 2. Generate standard logistics description & checkpoint
      let statusTitle = '';
      let defaultDesc = '';
      let defaultLocation = location || 'Regional Fulfillment Hub';

      switch (status) {
        case 'processing':
          statusTitle = 'Warehouse Processing';
          defaultDesc = 'Package picked, quality verified, and packed in tamper-proof container.';
          break;
        case 'shipped':
          statusTitle = 'Handed to Carrier';
          defaultDesc = `Package received by ${order.carrier}. Line-haul departure scan.`;
          defaultLocation = location || 'Outbound Logistics Terminal';
          break;
        case 'out_for_delivery':
          statusTitle = 'Out for Delivery';
          defaultDesc = `Courier has loaded package onto vehicle. On schedule for delivery today.`;
          defaultLocation = location || 'Destination Local Facility';
          break;
        case 'delivered':
          statusTitle = 'Delivered';
          defaultDesc = `Package successfully delivered to resident at destination address.`;
          defaultLocation = location || 'Destination Address Front Porch';
          break;
        case 'cancelled':
          statusTitle = 'Order Cancelled';
          defaultDesc = notes || 'Order was cancelled. Restocking items into inventory.';
          defaultLocation = 'Fulfillment Center';

          // Restock items on cancellation
          const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(id);
          for (const itm of items) {
            db.prepare('UPDATE products SET stock_quantity = stock_quantity + ? WHERE id = ?').run(itm.quantity, itm.product_id);
            const currentStock = db.prepare('SELECT stock_quantity FROM products WHERE id = ?').get(itm.product_id).stock_quantity;
            
            db.prepare(`
              INSERT INTO inventory_logs (
                id, product_id, product_name, sku, change_type, quantity_change,
                quantity_after, reference_id, notes, timestamp
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).run(
              `inv-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              itm.product_id,
              itm.product_name,
              itm.product_sku,
              'order_cancellation',
              itm.quantity,
              currentStock,
              id,
              `Restocked ${itm.quantity} units due to Order #${id} cancellation`,
              now
            );
          }
          break;
        default:
          statusTitle = `Status: ${status}`;
          defaultDesc = notes || `Status updated to ${status}`;
      }

      // 3. Add tracking event
      db.prepare(`
        INSERT INTO order_tracking_events (
          id, order_id, status, location, timestamp, description, completed
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(
        `evt-${Date.now()}`,
        id,
        statusTitle,
        defaultLocation,
        now,
        notes || defaultDesc,
        1
      );

      // 4. Activity log
      const admin = getAdminFromToken(req);
      const actorName = admin ? `Admin: ${admin.name}` : 'Admin: Logistics Dispatcher';
      db.prepare(`
        INSERT INTO activity_logs (id, event_type, actor, description, metadata, timestamp)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(
        `act-${Date.now()}`,
        'STATUS_UPDATED',
        actorName,
        `${actorName} updated Order #${id} status to "${status.toUpperCase()}"`,
        JSON.stringify({ 
          orderId: id, 
          status, 
          carrier: order.carrier,
          trackingNumber: order.tracking_number,
          location: defaultLocation,
          adminEmail: admin ? admin.email : 'admin@omniretail.com'
        }),
        now
      );
    });

    updateTransaction();

    res.json({
      success: true,
      message: `Order ${id} status updated to ${status}`,
      new_status: status
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST add custom tracking milestone event
router.post('/:id/tracking-event', (req, res) => {
  try {
    const { id } = req.params;
    const { status, location, description } = req.body;

    if (!status || !description) {
      return res.status(400).json({ success: false, error: 'Status and description are required' });
    }

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    const eventId = `evt-${Date.now()}`;
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    db.prepare(`
      INSERT INTO order_tracking_events (
        id, order_id, status, location, timestamp, description, completed
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(eventId, id, status, location || 'Transit Node', now, description, 1);

    const admin = getAdminFromToken(req);
    const actorName = admin ? `Admin: ${admin.name}` : 'Admin: Logistics Dispatcher';

    db.prepare(`
      INSERT INTO activity_logs (id, event_type, actor, description, metadata, timestamp)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      `act-${Date.now()}`,
      'TRACKING_EVENT_ADDED',
      actorName,
      `${actorName} added tracking checkpoint "${status}" at "${location || 'Transit Node'}" for Order #${id}`,
      JSON.stringify({ 
        orderId: id, 
        status, 
        location,
        description,
        adminEmail: admin ? admin.email : 'admin@omniretail.com'
      }),
      now
    );

    res.status(201).json({
      success: true,
      message: 'Tracking milestone added',
      data: { id: eventId, order_id: id, status, location, description, timestamp: now }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
