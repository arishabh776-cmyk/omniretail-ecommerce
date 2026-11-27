import express from 'express';
import db from '../db.js';
import { getAdminFromToken } from './auth.js';

const router = express.Router();

// Smart search keyword and synonym dictionary for common product queries
const SYNONYMS = {
  shoes: ['shoe', 'sneaker', 'sneakers', 'boot', 'boots', 'runner', 'runners', 'footwear'],
  shoe: ['shoes', 'sneaker', 'sneakers', 'boot', 'boots', 'runner', 'runners', 'footwear'],
  footwear: ['shoes', 'shoe', 'sneaker', 'sneakers', 'boot', 'boots', 'runner'],
  sneakers: ['sneaker', 'shoes', 'shoe', 'runner', 'runners', 'footwear'],
  sneaker: ['sneakers', 'shoes', 'shoe', 'runner', 'runners', 'footwear'],
  boots: ['boot', 'chelsea', 'shoes', 'shoe', 'footwear'],
  boot: ['boots', 'chelsea', 'shoes', 'shoe', 'footwear'],

  clothes: ['clothing', 'apparel', 'jacket', 'overcoat', 'shirt', 'hoodie', 'denim', 'jeans', 'pants'],
  clothing: ['clothes', 'apparel', 'jacket', 'overcoat', 'shirt', 'hoodie', 'denim', 'jeans', 'pants'],
  apparel: ['clothes', 'clothing', 'jacket', 'hoodie', 'shirt', 'jeans', 'pants', 'overcoat'],
  shirt: ['shirts', 'button-down', 'oxford', 'tee', 'apparel'],
  shirts: ['shirt', 'button-down', 'oxford', 'tee', 'apparel'],
  jacket: ['jackets', 'outerwear', 'biker', 'overcoat', 'coat'],
  jackets: ['jacket', 'outerwear', 'biker', 'overcoat', 'coat'],
  hoodie: ['hoodies', 'french terry', 'apparel'],
  hoodies: ['hoodie', 'french terry', 'apparel'],
  pants: ['jeans', 'denim', 'selvedge', 'trousers'],
  jeans: ['jean', 'denim', 'selvedge', 'pants'],

  laptop: ['laptops', 'aerobook', 'notebook', 'macbook', 'ultrabook', 'computer'],
  laptops: ['laptop', 'aerobook', 'notebook', 'macbook', 'ultrabook', 'computer'],
  computer: ['pc', 'laptop', 'desktop', 'aerobook', 'workstation'],

  watch: ['watches', 'chronograph', 'timepiece', 'horology', 'smartwatch'],
  watches: ['watch', 'chronograph', 'timepiece', 'horology', 'smartwatch'],

  bag: ['bags', 'duffel', 'backpack', 'weekender', 'wallet'],
  bags: ['bag', 'duffel', 'backpack', 'weekender', 'wallet'],
  backpack: ['backpacks', 'bag', 'bags', 'molle', 'tactical'],
  backpacks: ['backpack', 'bag', 'bags', 'molle', 'tactical'],
  wallet: ['wallets', 'bifold', 'cardholder', 'rfid'],

  phone: ['phones', 'smartphone', 'smartphones', 'mobile', 'cellular'],
  phones: ['phone', 'smartphone', 'smartphones', 'mobile', 'cellular'],
  smartphone: ['phone', 'phones', 'smartphones', 'mobile'],
  smartphones: ['phone', 'phones', 'smartphone', 'mobile'],

  headphone: ['headphones', 'earphone', 'earphones', 'earbuds', 'anc', 'audio'],
  headphones: ['headphone', 'earphone', 'earphones', 'earbuds', 'anc', 'audio'],
  earbuds: ['earbud', 'earphones', 'headphones', 'wireless', 'audio'],
  audio: ['sound', 'headphones', 'earbuds', 'microphone', 'studio'],

  electronics: ['electronic', 'tech', 'gadget', 'devices', 'hardware'],
  tech: ['electronics', 'gadget', 'device', 'hardware'],
  fashion: ['apparel', 'clothing', 'style', 'footwear', 'accessories'],
  beauty: ['cosmetics', 'skincare', 'perfume', 'fragrance', 'wellness', 'serum'],
  sports: ['fitness', 'gym', 'workout', 'outdoor', 'athletics', 'exercise'],
  groceries: ['grocery', 'food', 'gourmet', 'pantry', 'snack', 'coffee', 'tea', 'oil'],
  grocery: ['groceries', 'food', 'gourmet', 'pantry', 'snack', 'coffee', 'tea', 'oil'],

  skincare: ['skin', 'serum', 'cream', 'moisturizer', 'sonic', 'elixir'],
  serum: ['serums', 'skincare', 'elixir', 'hyaluronic', 'vitamin c'],
  perfume: ['perfumes', 'fragrance', 'fragrances', 'cologne', 'colognes', 'parfum'],
  fragrance: ['perfume', 'fragrances', 'cologne', 'parfum'],

  gym: ['fitness', 'workout', 'exercise', 'training', 'sports', 'dumbbell', 'weights', 'rower'],
  workout: ['gym', 'fitness', 'exercise', 'training', 'sports', 'weights'],
  weights: ['weight', 'dumbbell', 'dumbbells', 'strength', 'adjustable'],
  dumbbell: ['dumbbells', 'weights', 'strength', 'gym'],
  dumbbells: ['dumbbell', 'weights', 'strength', 'gym'],

  coffee: ['espresso', 'roast', 'beans', 'brew'],
  tea: ['matcha', 'ceremonial', 'herbal', 'green tea'],
};

function getSearchCandidates(rawToken) {
  const token = rawToken.toLowerCase().trim();
  const set = new Set([token]);

  if (token.endsWith('ies') && token.length > 4) {
    set.add(token.slice(0, -3) + 'y');
  } else if ((token.endsWith('ses') || token.endsWith('ches') || token.endsWith('shes') || token.endsWith('xes')) && token.length > 4) {
    set.add(token.slice(0, -2));
  } else if (token.endsWith('s') && !token.endsWith('ss') && token.length > 3) {
    set.add(token.slice(0, -1));
  }

  for (const term of Array.from(set)) {
    if (SYNONYMS[term]) {
      SYNONYMS[term].forEach(s => set.add(s));
    }
  }

  return Array.from(set);
}

// GET all products with filtering, searching, and sorting
router.get('/', (req, res) => {
  try {
    const { category, search, minPrice, maxPrice, inStock, sortBy, featured, trending } = req.query;

    let query = `
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (category && category !== 'all' && category !== 'undefined' && category !== 'null') {
      query += ` AND (p.category_id = ? OR c.slug = ?)`;
      params.push(category, category);
    }

    if (search && search.trim() && search !== 'undefined' && search !== 'null') {
      const tokens = search.trim().toLowerCase().split(/\s+/).filter(t => t.length > 0 && t !== 'undefined' && t !== 'null');
      if (tokens.length > 0) {
        const tokenClauses = [];
        for (const token of tokens) {
          const candidates = getSearchCandidates(token);
          const subClauses = candidates.map(() =>
            '(p.name LIKE ? OR p.description LIKE ? OR p.sku LIKE ? OR p.subcategory LIKE ? OR c.name LIKE ? OR c.slug LIKE ? OR p.seller_name LIKE ?)'
          ).join(' OR ');

          tokenClauses.push(`(${subClauses})`);
          candidates.forEach(cand => {
            const p = `%${cand}%`;
            params.push(p, p, p, p, p, p, p);
          });
        }
        query += ` AND (${tokenClauses.join(' AND ')})`;
      }
    }

    if (minPrice !== undefined && minPrice !== null && minPrice !== '' && minPrice !== 'undefined' && minPrice !== 'null' && !isNaN(parseFloat(minPrice))) {
      query += ` AND p.price >= ?`;
      params.push(parseFloat(minPrice));
    }

    if (maxPrice !== undefined && maxPrice !== null && maxPrice !== '' && maxPrice !== 'undefined' && maxPrice !== 'null' && !isNaN(parseFloat(maxPrice))) {
      query += ` AND p.price <= ?`;
      params.push(parseFloat(maxPrice));
    }

    if (inStock === 'true' || inStock === true || inStock === '1') {
      query += ` AND p.stock_quantity > 0`;
    }

    if (featured === 'true' || featured === '1') {
      query += ` AND p.featured = 1`;
    }

    if (trending === 'true' || trending === '1') {
      query += ` AND p.trending = 1`;
    }

    // Sorting
    switch (sortBy) {
      case 'price_asc':
        query += ` ORDER BY p.price ASC`;
        break;
      case 'price_desc':
        query += ` ORDER BY p.price DESC`;
        break;
      case 'rating':
        query += ` ORDER BY p.rating DESC, p.reviews_count DESC`;
        break;
      case 'newest':
        query += ` ORDER BY p.created_at DESC`;
        break;
      case 'name':
        query += ` ORDER BY p.name ASC`;
        break;
      default:
        query += ` ORDER BY p.featured DESC, p.trending DESC, p.rating DESC`;
    }

    const products = db.prepare(query).all(...params);

    const formattedProducts = products.map(p => ({
      ...p,
      specifications: p.specifications ? JSON.parse(p.specifications) : {},
      gallery: p.gallery ? JSON.parse(p.gallery) : [],
      is_low_stock: p.stock_quantity <= p.low_stock_threshold && p.stock_quantity > 0,
      is_out_of_stock: p.stock_quantity <= 0
    }));

    res.json({ success: true, count: formattedProducts.length, data: formattedProducts });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET low stock alerts
router.get('/alerts/low-stock', (req, res) => {
  try {
    const lowStockItems = db.prepare(`
      SELECT p.*, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.stock_quantity <= p.low_stock_threshold
      ORDER BY p.stock_quantity ASC
    `).all();

    res.json({ success: true, count: lowStockItems.length, data: lowStockItems });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET product by ID
router.get('/:id', (req, res) => {
  try {
    const product = db.prepare(`
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = ?
    `).get(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    // Get recent stock history for backend tracking preview
    const recentStockLogs = db.prepare(`
      SELECT * FROM inventory_logs
      WHERE product_id = ?
      ORDER BY timestamp DESC
      LIMIT 5
    `).all(product.id);

    res.json({
      success: true,
      data: {
        ...product,
        specifications: product.specifications ? JSON.parse(product.specifications) : {},
        gallery: product.gallery ? JSON.parse(product.gallery) : [],
        is_low_stock: product.stock_quantity <= product.low_stock_threshold && product.stock_quantity > 0,
        is_out_of_stock: product.stock_quantity <= 0,
        stock_history: recentStockLogs
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST add new product (Retailer)
router.post('/', (req, res) => {
  try {
    const {
      name,
      sku,
      category_id,
      subcategory,
      price,
      original_price,
      cost_price,
      stock_quantity,
      low_stock_threshold,
      description,
      specifications,
      image_url,
      gallery,
      featured,
      trending,
      seller_name
    } = req.body;

    if (!name || !price || !category_id) {
      return res.status(400).json({ success: false, error: 'Name, price, and category are required' });
    }

    const id = `prod-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const finalSku = sku || `SKU-${Date.now().toString().slice(-6)}`;
    const initialStock = parseInt(stock_quantity) || 0;
    const threshold = parseInt(low_stock_threshold) || 5;

    db.prepare(`
      INSERT INTO products (
        id, name, sku, category_id, subcategory, price, original_price, cost_price,
        stock_quantity, low_stock_threshold, rating, reviews_count, description,
        specifications, image_url, gallery, featured, trending, seller_name
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      name,
      finalSku,
      category_id,
      subcategory || 'General',
      parseFloat(price),
      original_price ? parseFloat(original_price) : null,
      cost_price ? parseFloat(cost_price) : (parseFloat(price) * 0.6),
      initialStock,
      threshold,
      5.0,
      1,
      description || '',
      typeof specifications === 'object' ? JSON.stringify(specifications) : (specifications || '{}'),
      image_url || 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&auto=format&fit=crop&q=80',
      Array.isArray(gallery) ? JSON.stringify(gallery) : JSON.stringify([image_url || '']),
      featured ? 1 : 0,
      trending ? 1 : 0,
      seller_name || 'Apex Official Store'
    );

    // Backend Tracking: Add initial inventory log
    if (initialStock > 0) {
      db.prepare(`
        INSERT INTO inventory_logs (
          id, product_id, product_name, sku, change_type, quantity_change,
          quantity_after, reference_id, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        `inv-${Date.now()}`,
        id,
        name,
        finalSku,
        'manual_restock',
        initialStock,
        initialStock,
        'INITIAL_SETUP',
        'Initial product catalog intake'
      );
    }

    // Backend Tracking: Activity log
    const admin = getAdminFromToken(req);
    const actorName = admin ? `Admin: ${admin.name}` : 'Admin: Catalog Manager';
    db.prepare(`
      INSERT INTO activity_logs (id, event_type, actor, description, metadata)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      `act-${Date.now()}`,
      'PRODUCT_ADDED',
      actorName,
      `${actorName} added new product: "${name}" ($${price}, SKU: ${finalSku}, Stock: ${initialStock})`,
      JSON.stringify({ id, name, sku: finalSku, price, stock: initialStock, adminEmail: admin?.email })
    );

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: { id, name, sku: finalSku, stock_quantity: initialStock }
    });
  } catch (error) {
    console.error('Error adding product:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT update product (Retailer)
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    const {
      name,
      sku,
      category_id,
      subcategory,
      price,
      original_price,
      cost_price,
      stock_quantity,
      low_stock_threshold,
      description,
      specifications,
      image_url,
      featured,
      trending,
      seller_name
    } = req.body;

    const newStock = stock_quantity !== undefined ? parseInt(stock_quantity) : existing.stock_quantity;
    const stockDiff = newStock - existing.stock_quantity;

    db.prepare(`
      UPDATE products SET
        name = COALESCE(?, name),
        sku = COALESCE(?, sku),
        category_id = COALESCE(?, category_id),
        subcategory = COALESCE(?, subcategory),
        price = COALESCE(?, price),
        original_price = COALESCE(?, original_price),
        cost_price = COALESCE(?, cost_price),
        stock_quantity = COALESCE(?, stock_quantity),
        low_stock_threshold = COALESCE(?, low_stock_threshold),
        description = COALESCE(?, description),
        specifications = COALESCE(?, specifications),
        image_url = COALESCE(?, image_url),
        featured = COALESCE(?, featured),
        trending = COALESCE(?, trending),
        seller_name = COALESCE(?, seller_name)
      WHERE id = ?
    `).run(
      name,
      sku,
      category_id,
      subcategory,
      price !== undefined ? parseFloat(price) : null,
      original_price !== undefined ? parseFloat(original_price) : null,
      cost_price !== undefined ? parseFloat(cost_price) : null,
      stock_quantity !== undefined ? newStock : null,
      low_stock_threshold !== undefined ? parseInt(low_stock_threshold) : null,
      description,
      specifications ? (typeof specifications === 'object' ? JSON.stringify(specifications) : specifications) : null,
      image_url,
      featured !== undefined ? (featured ? 1 : 0) : null,
      trending !== undefined ? (trending ? 1 : 0) : null,
      seller_name,
      id
    );

    // If stock was adjusted, record tracking log
    if (stockDiff !== 0) {
      db.prepare(`
        INSERT INTO inventory_logs (
          id, product_id, product_name, sku, change_type, quantity_change,
          quantity_after, reference_id, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        `inv-${Date.now()}`,
        id,
        name || existing.name,
        sku || existing.sku,
        'adjustment',
        stockDiff,
        newStock,
        'MANUAL_UPDATE',
        `Adjusted stock from ${existing.stock_quantity} to ${newStock}`
      );
    }

    const admin = getAdminFromToken(req);
    const actorName = admin ? `Admin: ${admin.name}` : 'Admin: Catalog Manager';

    db.prepare(`
      INSERT INTO activity_logs (id, event_type, actor, description, metadata)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      `act-${Date.now()}`,
      'PRODUCT_EDITED',
      actorName,
      `${actorName} updated details for product "${name || existing.name}"`,
      JSON.stringify({ id, name: name || existing.name, stockDiff, adminEmail: admin?.email })
    );

    res.json({ success: true, message: 'Product updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST restock inventory (Retailer quick restock)
router.post('/:id/restock', (req, res) => {
  try {
    const { id } = req.params;
    const { quantity, notes } = req.body;
    const restockUnits = parseInt(quantity);

    if (!restockUnits || restockUnits <= 0) {
      return res.status(400).json({ success: false, error: 'Positive restock quantity is required' });
    }

    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    const newStock = product.stock_quantity + restockUnits;

    // Update product stock
    db.prepare('UPDATE products SET stock_quantity = ? WHERE id = ?').run(newStock, id);

    // Backend Tracking: Add inventory ledger entry
    const logId = `inv-${Date.now()}`;
    db.prepare(`
      INSERT INTO inventory_logs (
        id, product_id, product_name, sku, change_type, quantity_change,
        quantity_after, reference_id, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      logId,
      id,
      product.name,
      product.sku,
      'manual_restock',
      restockUnits,
      newStock,
      `RESTOCK-${Date.now().toString().slice(-4)}`,
      notes || `Warehouse inbound restock (+${restockUnits} units)`
    );

    // Backend Tracking: Activity log
    const admin = getAdminFromToken(req);
    const actorName = admin ? `Admin: ${admin.name}` : 'Admin: Warehouse Manager';

    db.prepare(`
      INSERT INTO activity_logs (id, event_type, actor, description, metadata)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      `act-${Date.now()}`,
      'STOCK_RESTOCKED',
      actorName,
      `${actorName} restocked +${restockUnits} units for "${product.name}". New balance: ${newStock}`,
      JSON.stringify({ id, name: product.name, restocked: restockUnits, previousStock: product.stock_quantity, newStock, adminEmail: admin?.email })
    );

    res.json({
      success: true,
      message: `Successfully added ${restockUnits} units to stock`,
      data: {
        product_id: id,
        name: product.name,
        previous_stock: product.stock_quantity,
        new_stock: newStock
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE product (Retailer)
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    db.prepare('DELETE FROM products WHERE id = ?').run(id);

    const admin = getAdminFromToken(req);
    const actorName = admin ? `Admin: ${admin.name}` : 'Admin: Catalog Manager';

    db.prepare(`
      INSERT INTO activity_logs (id, event_type, actor, description, metadata)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      `act-${Date.now()}`,
      'PRODUCT_DELETED',
      actorName,
      `${actorName} deleted product "${existing.name}" (${existing.sku}) from catalog`,
      JSON.stringify({ id, name: existing.name, adminEmail: admin?.email })
    );

    res.json({ success: true, message: 'Product removed from catalog' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
