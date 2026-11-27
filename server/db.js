import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'ecommerce.db');
const db = new Database(dbPath);

// Enable WAL mode for concurrency and performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Initialize database schema
export function initDB() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      icon TEXT,
      image TEXT
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      sku TEXT UNIQUE NOT NULL,
      category_id TEXT NOT NULL,
      subcategory TEXT,
      price REAL NOT NULL,
      original_price REAL,
      cost_price REAL NOT NULL,
      stock_quantity INTEGER NOT NULL DEFAULT 0,
      low_stock_threshold INTEGER NOT NULL DEFAULT 5,
      rating REAL DEFAULT 4.5,
      reviews_count INTEGER DEFAULT 0,
      description TEXT,
      specifications TEXT, -- JSON string
      image_url TEXT,
      gallery TEXT, -- JSON string array
      featured INTEGER DEFAULT 0,
      trending INTEGER DEFAULT 0,
      seller_name TEXT DEFAULT 'Apex Official Store',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories (id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT,
      shipping_address TEXT NOT NULL, -- JSON string
      subtotal REAL NOT NULL,
      discount REAL DEFAULT 0,
      discount_code TEXT,
      shipping_fee REAL DEFAULT 0,
      tax REAL DEFAULT 0,
      total_amount REAL NOT NULL,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'paid',
      order_status TEXT NOT NULL DEFAULT 'placed', -- placed, confirmed, processing, shipped, out_for_delivery, delivered, cancelled
      carrier TEXT DEFAULT 'FedEx Express',
      tracking_number TEXT UNIQUE NOT NULL,
      estimated_delivery TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      product_name TEXT NOT NULL,
      product_sku TEXT NOT NULL,
      product_image TEXT,
      category_id TEXT,
      unit_price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      total_price REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS order_tracking_events (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      status TEXT NOT NULL,
      location TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      description TEXT NOT NULL,
      completed INTEGER DEFAULT 1,
      FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS inventory_logs (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      product_name TEXT,
      sku TEXT,
      change_type TEXT NOT NULL, -- 'order_sale', 'manual_restock', 'order_cancellation', 'adjustment'
      quantity_change INTEGER NOT NULL,
      quantity_after INTEGER NOT NULL,
      reference_id TEXT, -- order_id or restock note
      notes TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id TEXT PRIMARY KEY,
      event_type TEXT NOT NULL, -- 'ORDER_PLACED', 'STATUS_UPDATED', 'STOCK_RESTOCKED', 'PRODUCT_ADDED', 'PRODUCT_EDITED'
      actor TEXT NOT NULL,
      description TEXT NOT NULL,
      metadata TEXT, -- JSON string
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS coupons (
      code TEXT PRIMARY KEY,
      discount_percent REAL,
      discount_amount REAL,
      min_spend REAL DEFAULT 0,
      description TEXT,
      active INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT,
      role TEXT NOT NULL DEFAULT 'customer', -- 'customer', 'retailer', 'admin'
      phone TEXT,
      address TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  seedInitialData();
}

function seedInitialData() {
  const productCount = db.prepare('SELECT count(*) as count FROM products').get().count;
  // If we already have 70+ products, skip seeding
  if (productCount >= 60) {
    return;
  }

  console.log(`Current products in catalog: ${productCount}. Seeding complete 72-item catalog (12+ items per category)...`);

  // Clear existing products and categories to ensure a clean catalog with 12 items per category
  db.prepare('DELETE FROM products').run();
  db.prepare('DELETE FROM categories').run();

  // 1. Seed Categories
  const insertCategory = db.prepare(`
    INSERT INTO categories (id, name, slug, description, icon, image)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const categories = [
    {
      id: 'cat-electronics',
      name: 'Electronics & Tech',
      slug: 'electronics',
      description: 'Laptops, smart wearables, studio audio, 4K displays, and premium personal electronics',
      icon: 'Laptop',
      image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800&auto=format&fit=crop&q=80'
    },
    {
      id: 'cat-fashion',
      name: 'Fashion & Apparel',
      slug: 'fashion',
      description: 'Handcrafted leather outerwear, luxury timepieces, designer eyewear, and modern street apparel',
      icon: 'Shirt',
      image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&auto=format&fit=crop&q=80'
    },
    {
      id: 'cat-home',
      name: 'Home & Living',
      slug: 'home-living',
      description: 'Precision espresso machines, ergonomic furniture, smart lighting, and artisan homeware',
      icon: 'Home',
      image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&auto=format&fit=crop&q=80'
    },
    {
      id: 'cat-beauty',
      name: 'Beauty & Wellness',
      slug: 'beauty',
      description: 'Organic serums, niche perfumery, sonic skincare devices, and restorative wellness essentials',
      icon: 'Sparkles',
      image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80'
    },
    {
      id: 'cat-sports',
      name: 'Sports & Outdoors',
      slug: 'sports',
      description: 'Smart rowing machines, carbon trekking gear, adjustable weights, and performance apparel',
      icon: 'Dumbbell',
      image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80'
    },
    {
      id: 'cat-groceries',
      name: 'Gourmet & Groceries',
      slug: 'groceries',
      description: 'Single-origin Ethiopian roasts, cold-pressed Greek oils, ceremonial matcha, and artisanal pantry',
      icon: 'Apple',
      image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop&q=80'
    }
  ];

  for (const cat of categories) {
    insertCategory.run(cat.id, cat.name, cat.slug, cat.description, cat.icon, cat.image);
  }

  // 2. Seed 72 Products (12 items per category with verified images)
  const insertProduct = db.prepare(`
    INSERT INTO products (
      id, name, sku, category_id, subcategory, price, original_price, cost_price,
      stock_quantity, low_stock_threshold, rating, reviews_count, description,
      specifications, image_url, gallery, featured, trending, seller_name
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const products = [
    // -------------------------------------------------------------
    // CATEGORY 1: ELECTRONICS & TECH (12 ITEMS)
    // -------------------------------------------------------------
    {
      id: 'prod-elec-1',
      name: 'Nova Pro Wireless ANC Headphones',
      sku: 'SKU-AUD-001',
      category_id: 'cat-electronics',
      subcategory: 'Audio',
      price: 199.99,
      original_price: 249.99,
      cost_price: 110.00,
      stock_quantity: 42,
      low_stock_threshold: 8,
      rating: 4.9,
      reviews_count: 284,
      description: 'Studio-grade hybrid active noise cancellation with 45-hour battery life, ultra-plush memory foam earcups, and spatial audio with dynamic head tracking.',
      specifications: JSON.stringify({ 'Battery': '45 Hours', 'Bluetooth': 'v5.3 Low Latency', 'Driver': '40mm Custom Beryllium', 'Weight': '265g', 'Warranty': '2 Years' }),
      image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80']),
      featured: 1,
      trending: 1,
      seller_name: 'Apex Audio Labs'
    },
    {
      id: 'prod-elec-2',
      name: 'AeroBook Ultra Slim 15" OLED Laptop',
      sku: 'SKU-LAP-002',
      category_id: 'cat-electronics',
      subcategory: 'Computers',
      price: 1199.00,
      original_price: 1399.00,
      cost_price: 850.00,
      stock_quantity: 14,
      low_stock_threshold: 5,
      rating: 4.8,
      reviews_count: 112,
      description: 'Equipped with 3.2K 120Hz OLED InfinityEdge display, 16-core processor, 32GB LPDDR5X RAM, 1TB NVMe Gen4 SSD, and aerospace magnesium chassis.',
      specifications: JSON.stringify({ 'Processor': 'Intel Core Ultra 7', 'Display': '15.6" 3.2K OLED 120Hz', 'RAM': '32GB LPDDR5X', 'Storage': '1TB NVMe SSD', 'Weight': '1.39 kg' }),
      image_url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&auto=format&fit=crop&q=80']),
      featured: 1,
      trending: 0,
      seller_name: 'OmniTech Direct'
    },
    {
      id: 'prod-elec-3',
      name: 'Titan Horizon Smartwatch Sapphire Edition',
      sku: 'SKU-WTC-003',
      category_id: 'cat-electronics',
      subcategory: 'Wearables',
      price: 249.50,
      original_price: 299.00,
      cost_price: 140.00,
      stock_quantity: 4, // Low stock demo!
      low_stock_threshold: 6,
      rating: 4.7,
      reviews_count: 98,
      description: 'Aerospace-grade titanium bezel with sapphire crystal glass. Features advanced ECG, SpO2 blood oxygen tracking, dual-frequency GPS, and 14-day battery life.',
      specifications: JSON.stringify({ 'Material': 'Titanium & Sapphire Glass', 'Water Resistance': '10 ATM (100m)', 'Battery': 'Up to 14 Days', 'Sensors': 'ECG, Optical Heart Rate, GPS' }),
      image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 1,
      seller_name: 'Apex Wearables'
    },
    {
      id: 'prod-elec-4',
      name: 'Lumina 4K UHD Smart Cinema Projector',
      sku: 'SKU-PRJ-004',
      category_id: 'cat-electronics',
      subcategory: 'Home Entertainment',
      price: 589.99,
      original_price: 699.99,
      cost_price: 360.00,
      stock_quantity: 21,
      low_stock_threshold: 5,
      rating: 4.6,
      reviews_count: 67,
      description: 'Laser-driven 2500 ANSI Lumens cinema projector with Dolby Atmos built-in soundbar, instant auto keystone, and 200-inch projection capability.',
      specifications: JSON.stringify({ 'Resolution': '4K UHD (3840x2160)', 'Brightness': '2500 ANSI Lumens', 'Audio': 'Harman Kardon 30W', 'Connectivity': 'Wi-Fi 6, HDMI 2.1 eARC' }),
      image_url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'OmniTech Direct'
    },
    {
      id: 'prod-elec-5',
      name: 'PulseSound 360 Waterproof Wireless Speaker',
      sku: 'SKU-AUD-005',
      category_id: 'cat-electronics',
      subcategory: 'Audio',
      price: 89.00,
      original_price: 119.00,
      cost_price: 45.00,
      stock_quantity: 36,
      low_stock_threshold: 8,
      rating: 4.8,
      reviews_count: 142,
      description: 'Immersive 360-degree sound with deep bass radiators, IP67 waterproof construction, party pairing mode, and 24 hours of playback.',
      specifications: JSON.stringify({ 'Battery': '24 Hours', 'Waterproof': 'IP67 Submersible', 'Output': '40W Peak', 'Weight': '580g' }),
      image_url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 1,
      seller_name: 'Apex Audio Labs'
    },
    {
      id: 'prod-elec-6',
      name: 'ProMirrorless 4K Full-Frame Digital Camera',
      sku: 'SKU-CAM-006',
      category_id: 'cat-electronics',
      subcategory: 'Photography',
      price: 1450.00,
      original_price: 1699.00,
      cost_price: 990.00,
      stock_quantity: 8,
      low_stock_threshold: 3,
      rating: 4.9,
      reviews_count: 76,
      description: '33MP full-frame Exmor R BSI CMOS sensor with 4K 60p 10-bit recording, 5-axis sensor-shift image stabilization, and real-time eye autofocus.',
      specifications: JSON.stringify({ 'Sensor': '33MP Full-Frame', 'Video': '4K 60p 10-Bit', 'Autofocus': '759 Phase-Detect Points', 'Mount': 'E-Mount' }),
      image_url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&auto=format&fit=crop&q=80']),
      featured: 1,
      trending: 0,
      seller_name: 'OmniTech Direct'
    },
    {
      id: 'prod-elec-7',
      name: 'KeyChron Master RGB Hot-Swap Mechanical Keyboard',
      sku: 'SKU-ACC-007',
      category_id: 'cat-electronics',
      subcategory: 'Accessories',
      price: 139.99,
      original_price: 169.99,
      cost_price: 70.00,
      stock_quantity: 25,
      low_stock_threshold: 5,
      rating: 4.9,
      reviews_count: 310,
      description: 'Gasket-mounted wireless mechanical keyboard with double-shot PBT keycaps, pre-lubed Gateron Pro switches, and aluminum chassis.',
      specifications: JSON.stringify({ 'Layout': '75% Compact', 'Switches': 'Gateron G Pro Brown', 'Connectivity': 'Bluetooth 5.1 / 2.4G / Type-C', 'Battery': '4000 mAh' }),
      image_url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 1,
      seller_name: 'OmniTech Direct'
    },
    {
      id: 'prod-elec-8',
      name: 'QuantumGlide Ergonomic Wireless Mouse',
      sku: 'SKU-ACC-008',
      category_id: 'cat-electronics',
      subcategory: 'Accessories',
      price: 79.99,
      original_price: 99.99,
      cost_price: 35.00,
      stock_quantity: 40,
      low_stock_threshold: 8,
      rating: 4.7,
      reviews_count: 185,
      description: 'MagSpeed electromagnetic scrolling wheel with 8000 DPI Darkfield sensor that tracks on glass, ergonomic thumb rest, and multi-device flow.',
      specifications: JSON.stringify({ 'Sensor': 'Darkfield 8000 DPI', 'Battery': '70 Days Per Charge', 'Buttons': '7 Programmable', 'Weight': '141g' }),
      image_url: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'OmniTech Direct'
    },
    {
      id: 'prod-elec-9',
      name: 'VisionPro Curved UltraWide 34" QHD Monitor',
      sku: 'SKU-MON-009',
      category_id: 'cat-electronics',
      subcategory: 'Displays',
      price: 649.00,
      original_price: 799.00,
      cost_price: 420.00,
      stock_quantity: 11,
      low_stock_threshold: 4,
      rating: 4.8,
      reviews_count: 94,
      description: '1800R curved Nano IPS panel with 165Hz refresh rate, 1ms response time, HDR 600, USB-C 90W power delivery, and built-in KVM switch.',
      specifications: JSON.stringify({ 'Size': '34" Curved 21:9', 'Resolution': '3440 x 1440 QHD', 'Refresh Rate': '165Hz', 'Ports': 'Thunderbolt 4, HDMI 2.1, DP' }),
      image_url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80']),
      featured: 1,
      trending: 0,
      seller_name: 'OmniTech Direct'
    },
    {
      id: 'prod-elec-10',
      name: 'SkyDrone 4K HDR GPS Foldable Quadcopter',
      sku: 'SKU-DRN-010',
      category_id: 'cat-electronics',
      subcategory: 'Drones',
      price: 429.00,
      original_price: 499.00,
      cost_price: 260.00,
      stock_quantity: 15,
      low_stock_threshold: 4,
      rating: 4.7,
      reviews_count: 104,
      description: 'Sub-249g lightweight drone with 3-axis gimbal, 4K 30fps HDR video, 10km video transmission, 38-minute max flight time, and obstacle avoidance.',
      specifications: JSON.stringify({ 'Weight': '249 grams', 'Flight Time': '38 Minutes', 'Range': '10 km OcuSync', 'Camera': '4K HDR 1/1.3" Sensor' }),
      image_url: 'https://images.unsplash.com/photo-1507582020434-9e063fe04938?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1507582020434-9e063fe04938?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 1,
      seller_name: 'Apex Wearables'
    },
    {
      id: 'prod-elec-11',
      name: 'MagCharge 3-in-1 Aluminum Wireless Station',
      sku: 'SKU-ACC-011',
      category_id: 'cat-electronics',
      subcategory: 'Accessories',
      price: 69.99,
      original_price: 89.99,
      cost_price: 28.00,
      stock_quantity: 52,
      low_stock_threshold: 10,
      rating: 4.8,
      reviews_count: 220,
      description: 'Fast 15W MagSafe charging stand for smartphone, smartwatch, and wireless earbuds simultaneously. Machined aircraft-grade aluminum.',
      specifications: JSON.stringify({ 'Input': 'USB-C 30W PD', 'Output': '15W Fast Wireless', 'Material': 'Solid Anodized Aluminum', 'Safety': 'Foreign Object Detection' }),
      image_url: 'https://images.unsplash.com/photo-1586105251261-72a756497a11?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1586105251261-72a756497a11?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Apex Audio Labs'
    },
    {
      id: 'prod-elec-12',
      name: 'StudioWave USB-C Condenser Studio Microphone',
      sku: 'SKU-AUD-012',
      category_id: 'cat-electronics',
      subcategory: 'Audio',
      price: 119.00,
      original_price: 149.00,
      cost_price: 55.00,
      stock_quantity: 22,
      low_stock_threshold: 5,
      rating: 4.8,
      reviews_count: 165,
      description: 'Broadcast-quality 24-bit/96kHz audio with cardioid and omnidirectional pickup patterns, zero-latency headphone monitoring, and shock mount.',
      specifications: JSON.stringify({ 'Sample Rate': '24-Bit / 96kHz', 'Patterns': 'Cardioid / Omni', 'Connection': 'USB-C Digital', 'Included': 'Boom Arm & Pop Filter' }),
      image_url: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Apex Audio Labs'
    },

    // -------------------------------------------------------------
    // CATEGORY 2: FASHION & APPAREL (12 ITEMS)
    // -------------------------------------------------------------
    {
      id: 'prod-fash-1',
      name: 'Heritage Italian Nappa Leather Biker Jacket',
      sku: 'SKU-FSH-001',
      category_id: 'cat-fashion',
      subcategory: 'Outerwear',
      price: 349.00,
      original_price: 450.00,
      cost_price: 180.00,
      stock_quantity: 18,
      low_stock_threshold: 4,
      rating: 4.9,
      reviews_count: 145,
      description: 'Handcrafted from 100% full-grain Italian calfskin with brushed silver hardware, silk-blend lining, and tailored silhouette for timeless elegance.',
      specifications: JSON.stringify({ 'Material': '100% Full-Grain Italian Leather', 'Lining': 'Silk-Poly Blend', 'Closure': 'Heavy Duty YKK Zippers', 'Fit': 'Slim Tailored' }),
      image_url: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&auto=format&fit=crop&q=80']),
      featured: 1,
      trending: 1,
      seller_name: 'Atelier Sartorial'
    },
    {
      id: 'prod-fash-2',
      name: 'Solstice Polarized Acetate Sunglasses',
      sku: 'SKU-FSH-002',
      category_id: 'cat-fashion',
      subcategory: 'Accessories',
      price: 89.00,
      original_price: 120.00,
      cost_price: 35.00,
      stock_quantity: 35,
      low_stock_threshold: 10,
      rating: 4.8,
      reviews_count: 89,
      description: 'Crafted with premium Mazzucchelli acetate frames and scratch-resistant CR-39 UV400 polarized emerald lenses for ultimate sun clarity.',
      specifications: JSON.stringify({ 'Frame': 'Bio-Acetate', 'Lens': 'UV400 Polarized CR-39', 'Hardware': '5-Barrel German Hinges', 'Case': 'Full Leather Hardcase Included' }),
      image_url: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 1,
      seller_name: 'Atelier Sartorial'
    },
    {
      id: 'prod-fash-3',
      name: 'Vanguard Minimalist Minimal Runner Sneakers',
      sku: 'SKU-FSH-003',
      category_id: 'cat-fashion',
      subcategory: 'Footwear',
      price: 129.00,
      original_price: 165.00,
      cost_price: 55.00,
      stock_quantity: 28,
      low_stock_threshold: 8,
      rating: 4.7,
      reviews_count: 178,
      description: 'Breathable engineered knit upper with cloud-foam dual density midsole, bio-rubber grip outsole, and antibacterial removable footbed.',
      specifications: JSON.stringify({ 'Upper': 'Engineered Recycled Knit', 'Midsole': 'Ultra-Resilient CloudFoam', 'Outsole': 'Natural Vulcanized Rubber', 'Weight': '210g per shoe' }),
      image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80']),
      featured: 1,
      trending: 0,
      seller_name: 'Stride Footwear Co.'
    },
    {
      id: 'prod-fash-4',
      name: 'Cashmere Wool Blend Tailored Overcoat',
      sku: 'SKU-FSH-004',
      category_id: 'cat-fashion',
      subcategory: 'Outerwear',
      price: 289.00,
      original_price: 360.00,
      cost_price: 150.00,
      stock_quantity: 14,
      low_stock_threshold: 4,
      rating: 4.9,
      reviews_count: 64,
      description: 'Luxurious 80% Mongolian cashmere and 20% virgin wool coat. Features notch lapels, horn button closures, and satin twill lining.',
      specifications: JSON.stringify({ 'Material': '80% Cashmere, 20% Virgin Wool', 'Length': 'Knee Length', 'Closure': 'Single-Breasted 3-Button', 'Origin': 'Made in Portugal' }),
      image_url: 'https://images.unsplash.com/photo-1539533018447-63fcce667823?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1539533018447-63fcce667823?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Atelier Sartorial'
    },
    {
      id: 'prod-fash-5',
      name: 'Classic Chronograph Horology Leather Watch',
      sku: 'SKU-FSH-005',
      category_id: 'cat-fashion',
      subcategory: 'Accessories',
      price: 185.00,
      original_price: 230.00,
      cost_price: 85.00,
      stock_quantity: 20,
      low_stock_threshold: 5,
      rating: 4.8,
      reviews_count: 110,
      description: 'Japanese Miyota quartz movement with sapphire crystal glass, 316L stainless steel case, and genuine Horween vegetable-tanned leather strap.',
      specifications: JSON.stringify({ 'Movement': 'Miyota Chronograph Quartz', 'Case': '41mm 316L Stainless Steel', 'Water Resistance': '5 ATM', 'Strap': 'Horween Leather 20mm' }),
      image_url: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80']),
      featured: 1,
      trending: 1,
      seller_name: 'Atelier Sartorial'
    },
    {
      id: 'prod-fash-6',
      name: 'Florence Full-Grain Leather Weekender Duffel',
      sku: 'SKU-FSH-006',
      category_id: 'cat-fashion',
      subcategory: 'Bags',
      price: 219.00,
      original_price: 275.00,
      cost_price: 105.00,
      stock_quantity: 16,
      low_stock_threshold: 4,
      rating: 4.9,
      reviews_count: 92,
      description: 'TSA carry-on approved travel duffel featuring separate ventilated shoe compartment, padded 16" laptop sleeve, and solid brass hardware.',
      specifications: JSON.stringify({ 'Material': 'Vegetable Tanned Cowhide', 'Capacity': '45 Liters', 'Dimensions': '52 x 28 x 26 cm', 'Hardware': 'Solid Antique Brass' }),
      image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 1,
      seller_name: 'Atelier Sartorial'
    },
    {
      id: 'prod-fash-7',
      name: 'Raw Selvedge Slim Indigo Denim Jeans',
      sku: 'SKU-FSH-007',
      category_id: 'cat-fashion',
      subcategory: 'Pants',
      price: 115.00,
      original_price: 140.00,
      cost_price: 50.00,
      stock_quantity: 32,
      low_stock_threshold: 6,
      rating: 4.7,
      reviews_count: 85,
      description: '14oz Kurabo Japanese shuttle-loom selvedge denim. Unwashed raw finish that creases and fades with custom patina to your body.',
      specifications: JSON.stringify({ 'Denim': '14oz Japanese Selvedge', 'Fit': 'Slim Straight', 'Hardware': 'Copper Rivets & Donut Buttons', 'Weave': 'Right-Hand Twill' }),
      image_url: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Stride Footwear Co.'
    },
    {
      id: 'prod-fash-8',
      name: 'Urban Heavyweight French Terry Hoodie',
      sku: 'SKU-FSH-008',
      category_id: 'cat-fashion',
      subcategory: 'Apparel',
      price: 85.00,
      original_price: 110.00,
      cost_price: 35.00,
      stock_quantity: 45,
      low_stock_threshold: 10,
      rating: 4.8,
      reviews_count: 215,
      description: 'Custom milled 500 GSM heavyweight French terry cotton. Double-layered hood, ribbed side gussets, and pre-shrunk vintage wash.',
      specifications: JSON.stringify({ 'Fabric': '500 GSM 100% Combed Cotton', 'Fit': 'Boxy Relaxed', 'Care': 'Machine Wash Cold', 'Origin': 'Made in USA' }),
      image_url: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Stride Footwear Co.'
    },
    {
      id: 'prod-fash-9',
      name: 'Artisan Handcrafted Goodyear Chelsea Boots',
      sku: 'SKU-FSH-009',
      category_id: 'cat-fashion',
      subcategory: 'Footwear',
      price: 195.00,
      original_price: 245.00,
      cost_price: 95.00,
      stock_quantity: 19,
      low_stock_threshold: 5,
      rating: 4.9,
      reviews_count: 130,
      description: 'Goodyear welted construction with French suede leather, natural cork bed filler, Dainite studded rubber sole, and elastic side gores.',
      specifications: JSON.stringify({ 'Upper': 'Calf Suede', 'Sole': 'Dainite Rubber Sole', 'Construction': '360 Goodyear Welt', 'Fit': 'True to Size' }),
      image_url: 'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1638247025967-b4e38f787b76?w=800&auto=format&fit=crop&q=80']),
      featured: 1,
      trending: 0,
      seller_name: 'Stride Footwear Co.'
    },
    {
      id: 'prod-fash-10',
      name: 'Minimalist Slim RFID Leather Bifold Wallet',
      sku: 'SKU-FSH-010',
      category_id: 'cat-fashion',
      subcategory: 'Accessories',
      price: 48.00,
      original_price: 65.00,
      cost_price: 18.00,
      stock_quantity: 60,
      low_stock_threshold: 12,
      rating: 4.8,
      reviews_count: 340,
      description: 'Ultra-slim profile holds up to 10 cards and flat cash with military-grade RFID blocking liner and hand-stitched waxed linen thread.',
      specifications: JSON.stringify({ 'Leather': 'Full-Grain Badalassi Carlo', 'Capacity': '8-10 Cards + Cash', 'Thickness': '0.8 cm', 'RFID': 'Dual Layer Blocking' }),
      image_url: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Atelier Sartorial'
    },
    {
      id: 'prod-fash-11',
      name: 'Tailored Oxford Cotton Button-Down Shirt',
      sku: 'SKU-FSH-011',
      category_id: 'cat-fashion',
      subcategory: 'Apparel',
      price: 68.00,
      original_price: 85.00,
      cost_price: 28.00,
      stock_quantity: 38,
      low_stock_threshold: 8,
      rating: 4.7,
      reviews_count: 98,
      description: 'Classic heavy Oxford cloth woven from two-ply American Supima cotton yarns. Mother of pearl buttons with reinforced collar roll.',
      specifications: JSON.stringify({ 'Fabric': '100% American Supima Cotton', 'Buttons': 'Real Mother of Pearl', 'Collar': 'Button-Down Roll', 'Fit': 'Classic Tailored' }),
      image_url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Atelier Sartorial'
    },
    {
      id: 'prod-fash-12',
      name: 'Wide Brim Merino Wool Fedora Hat',
      sku: 'SKU-FSH-012',
      category_id: 'cat-fashion',
      subcategory: 'Accessories',
      price: 75.00,
      original_price: 95.00,
      cost_price: 30.00,
      stock_quantity: 24,
      low_stock_threshold: 6,
      rating: 4.6,
      reviews_count: 52,
      description: '100% Australian Merino wool felt fedora with teardrop crown, genuine tonal leather band, and moisture-wicking cotton sweatband.',
      specifications: JSON.stringify({ 'Material': '100% Australian Wool Felt', 'Brim': '7.5 cm Flat Brim', 'Crown': 'Teardrop Crease', 'Sweatband': 'Cotton Twill' }),
      image_url: 'https://images.unsplash.com/photo-1514327605112-b887c0e61c0a?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1514327605112-b887c0e61c0a?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Atelier Sartorial'
    },

    // -------------------------------------------------------------
    // CATEGORY 3: HOME & LIVING (12 ITEMS)
    // -------------------------------------------------------------
    {
      id: 'prod-home-1',
      name: 'BaristaTouch Precision Espresso Machine',
      sku: 'SKU-HOM-001',
      category_id: 'cat-home',
      subcategory: 'Kitchen',
      price: 489.99,
      original_price: 599.99,
      cost_price: 290.00,
      stock_quantity: 12,
      low_stock_threshold: 4,
      rating: 4.9,
      reviews_count: 310,
      description: '15-bar Italian pump with PID temperature control, stainless steel dual boiler system, and micro-foam steam wand for third-wave specialty espresso at home.',
      specifications: JSON.stringify({ 'Pump': '15-Bar Italian Ulka', 'Boiler': 'Dual Stainless Steel ThermoBlock', 'Water Tank': '2.2 Liters', 'Interface': 'Capacitive Touch OLED' }),
      image_url: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=800&auto=format&fit=crop&q=80']),
      featured: 1,
      trending: 1,
      seller_name: 'Living Space Innovations'
    },
    {
      id: 'prod-home-2',
      name: 'ErgoComfort Pro Mesh Executive Chair',
      sku: 'SKU-HOM-002',
      category_id: 'cat-home',
      subcategory: 'Furniture',
      price: 299.00,
      original_price: 380.00,
      cost_price: 160.00,
      stock_quantity: 3, // Low stock demo!
      low_stock_threshold: 5,
      rating: 4.8,
      reviews_count: 164,
      description: 'Adaptive 3D lumbar support, breathable German elastomer mesh, 4D adjustable armrests, and 135-degree synchronous recline with aluminum base.',
      specifications: JSON.stringify({ 'Mechanism': 'Multi-tilt synchro mechanism', 'Gas Lift': 'Class 4 BIFMA Certified', 'Max Weight': '150 kg (330 lbs)', 'Base': 'Polished Cast Aluminum' }),
      image_url: 'https://images.unsplash.com/photo-1580481077195-c328a37db719?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1580481077195-c328a37db719?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 1,
      seller_name: 'Living Space Innovations'
    },
    {
      id: 'prod-home-3',
      name: 'Aura Minimalist Ambient Brass Desk Lamp',
      sku: 'SKU-HOM-003',
      category_id: 'cat-home',
      subcategory: 'Lighting',
      price: 79.99,
      original_price: 99.99,
      cost_price: 32.00,
      stock_quantity: 45,
      low_stock_threshold: 10,
      rating: 4.6,
      reviews_count: 53,
      description: 'Solid machined brass stem with hand-blown opal glass diffuser. Stepless touch dimming and integrated Qi fast wireless charging base.',
      specifications: JSON.stringify({ 'Color Temp': '2700K - 5000K Tunable', 'Lumens': '800 LM', 'Wireless Charger': '15W Fast Charge', 'Material': 'Solid Brass & Opal Glass' }),
      image_url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Living Space Innovations'
    },
    {
      id: 'prod-home-4',
      name: 'PureAir Smart True-HEPA Air Purifier',
      sku: 'SKU-HOM-004',
      category_id: 'cat-home',
      subcategory: 'Appliances',
      price: 159.00,
      original_price: 199.00,
      cost_price: 85.00,
      stock_quantity: 26,
      low_stock_threshold: 6,
      rating: 4.8,
      reviews_count: 140,
      description: 'Captures 99.97% of airborne particles down to 0.1 microns including pollen, dust, smoke, and pet dander. Ultra-quiet 22dB sleep mode.',
      specifications: JSON.stringify({ 'Coverage': 'Up to 500 sq ft', 'Filter': 'H13 Medical Grade HEPA', 'CADR': '260 CFM', 'Smart App': 'iOS & Android' }),
      image_url: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800&auto=format&fit=crop&q=80']),
      featured: 1,
      trending: 0,
      seller_name: 'Living Space Innovations'
    },
    {
      id: 'prod-home-5',
      name: 'Nordic Stoneware 16-Piece Matte Dinnerware Set',
      sku: 'SKU-HOM-005',
      category_id: 'cat-home',
      subcategory: 'Dining',
      price: 129.00,
      original_price: 160.00,
      cost_price: 60.00,
      stock_quantity: 30,
      low_stock_threshold: 6,
      rating: 4.9,
      reviews_count: 182,
      description: 'Hand-glazed organic stoneware fired at 1250°C. Service for 4 including dinner plates, salad bowls, side plates, and cups. Microwave and dishwasher safe.',
      specifications: JSON.stringify({ 'Pieces': '16 Pieces (Service for 4)', 'Material': 'Lead-Free Dense Stoneware', 'Finish': 'Satin Matte Charcoal', 'Dishwasher Safe': 'Yes' }),
      image_url: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Living Space Innovations'
    },
    {
      id: 'prod-home-6',
      name: 'RobotVac LiDAR Smart Mapping Vacuum Cleaner',
      sku: 'SKU-HOM-006',
      category_id: 'cat-home',
      subcategory: 'Appliances',
      price: 349.00,
      original_price: 429.00,
      cost_price: 210.00,
      stock_quantity: 14,
      low_stock_threshold: 4,
      rating: 4.7,
      reviews_count: 95,
      description: '4000Pa suction power with precision LiDAR room mapping, no-go zone setup, sonic vibrating mopping pad, and auto carpet boost.',
      specifications: JSON.stringify({ 'Suction': '4000 Pa', 'Navigation': 'LDS Laser LiDAR', 'Runtime': '180 Minutes', 'Dustbin': '450 ml + 300 ml Water' }),
      image_url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 1,
      seller_name: 'Living Space Innovations'
    },
    {
      id: 'prod-home-7',
      name: 'Handwoven Moroccan Wool Area Rug (5x8 ft)',
      sku: 'SKU-HOM-007',
      category_id: 'cat-home',
      subcategory: 'Decor',
      price: 245.00,
      original_price: 310.00,
      cost_price: 120.00,
      stock_quantity: 10,
      low_stock_threshold: 3,
      rating: 4.8,
      reviews_count: 48,
      description: 'Hand-knotted from 100% natural un-dyed New Zealand wool with tribal geometric lattice pattern and plush 1.2-inch pile height.',
      specifications: JSON.stringify({ 'Dimensions': '5 ft x 8 ft (150x240cm)', 'Pile': '1.2 inch Plush Wool', 'Origin': 'Hand-Knotted in Morocco', 'Care': 'Professional Clean' }),
      image_url: 'https://images.unsplash.com/photo-1600121848594-d8644e57abab?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1600121848594-d8644e57abab?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Living Space Innovations'
    },
    {
      id: 'prod-home-8',
      name: 'Electric Gooseneck Precision Temperature Kettle',
      sku: 'SKU-HOM-008',
      category_id: 'cat-home',
      subcategory: 'Kitchen',
      price: 89.50,
      original_price: 110.00,
      cost_price: 40.00,
      stock_quantity: 38,
      low_stock_threshold: 8,
      rating: 4.9,
      reviews_count: 260,
      description: 'To-the-degree variable temperature control (104°F - 212°F) with 60-minute keep-warm mode, count-up brew stopwatch, and counterbalanced handle.',
      specifications: JSON.stringify({ 'Capacity': '0.9 Liters', 'Power': '1200W Rapid Boil', 'Material': '304 Food-Grade Stainless Steel', 'Display': 'LCD Screen' }),
      image_url: 'https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?w=800&auto=format&fit=crop&q=80']),
      featured: 1,
      trending: 0,
      seller_name: 'Living Space Innovations'
    },
    {
      id: 'prod-home-9',
      name: 'Ultrasonic Ceramic Essential Oil Diffuser',
      sku: 'SKU-HOM-009',
      category_id: 'cat-home',
      subcategory: 'Decor',
      price: 45.00,
      original_price: 60.00,
      cost_price: 18.00,
      stock_quantity: 50,
      low_stock_threshold: 10,
      rating: 4.7,
      reviews_count: 115,
      description: 'Handcrafted ceramic stone shell with whisper-quiet ultrasonic vibrations that preserve the therapeutic properties of pure essential oils.',
      specifications: JSON.stringify({ 'Capacity': '120 ml', 'Runtime': 'Up to 8 Hours', 'Light': 'Warm Ambient LED Glow', 'Auto Shut-Off': 'Yes' }),
      image_url: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Living Space Innovations'
    },
    {
      id: 'prod-home-10',
      name: 'Solid White Oak Minimalist Bedside Table',
      sku: 'SKU-HOM-010',
      category_id: 'cat-home',
      subcategory: 'Furniture',
      price: 175.00,
      original_price: 220.00,
      cost_price: 85.00,
      stock_quantity: 15,
      low_stock_threshold: 4,
      rating: 4.8,
      reviews_count: 58,
      description: 'Crafted from sustainable North American white oak with soft-close undermount drawer slide and natural satin wax oil finish.',
      specifications: JSON.stringify({ 'Wood': '100% Solid White Oak', 'Dimensions': '45 x 38 x 50 cm', 'Drawer': 'Soft-Close Concealed Slide', 'Assembly': 'No Assembly Required' }),
      image_url: 'https://images.unsplash.com/photo-1532372320572-cda25653a26d?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1532372320572-cda25653a26d?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Living Space Innovations'
    },
    {
      id: 'prod-home-11',
      name: '100% Organic French Flax Linen Duvet Set',
      sku: 'SKU-HOM-011',
      category_id: 'cat-home',
      subcategory: 'Bedding',
      price: 189.00,
      original_price: 240.00,
      cost_price: 90.00,
      stock_quantity: 21,
      low_stock_threshold: 5,
      rating: 4.9,
      reviews_count: 140,
      description: 'Woven from premium French flax, pre-washed for relaxed texture that grows softer with every wash. Includes duvet cover and two pillow shams.',
      specifications: JSON.stringify({ 'Material': '100% French Flax Linen', 'Certification': 'OEKO-TEX Standard 100', 'Closure': 'Hidden Coconut Buttons', 'Size': 'Queen / King' }),
      image_url: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 1,
      seller_name: 'Living Space Innovations'
    },
    {
      id: 'prod-home-12',
      name: 'Handcrafted Damascus Steel 8" Chef Knife',
      sku: 'SKU-HOM-012',
      category_id: 'cat-home',
      subcategory: 'Kitchen',
      price: 119.00,
      original_price: 150.00,
      cost_price: 48.00,
      stock_quantity: 27,
      low_stock_threshold: 6,
      rating: 4.9,
      reviews_count: 205,
      description: '67 layers of Japanese VG-10 high-carbon Damascus steel hardened to 60±2 HRC. Ergonomic resin-stabilized burl wood handle.',
      specifications: JSON.stringify({ 'Blade': '67-Layer VG-10 Damascus', 'Hardness': '60-62 HRC', 'Blade Length': '8 Inches (20 cm)', 'Handle': 'Stabilized Blue Burl Wood' }),
      image_url: 'https://images.unsplash.com/photo-1593618998160-e34014e67546?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1593618998160-e34014e67546?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Living Space Innovations'
    },

    // -------------------------------------------------------------
    // CATEGORY 4: BEAUTY & WELLNESS (12 ITEMS)
    // -------------------------------------------------------------
    {
      id: 'prod-beau-1',
      name: 'Botanical Radiance Vitamin C + Hyaluronic Serum',
      sku: 'SKU-BEA-001',
      category_id: 'cat-beauty',
      subcategory: 'Skincare',
      price: 46.00,
      original_price: 58.00,
      cost_price: 14.00,
      stock_quantity: 80,
      low_stock_threshold: 15,
      rating: 4.9,
      reviews_count: 420,
      description: 'Formulated with 15% pure L-Ascorbic Acid, Ferulic Acid, and multi-molecular weight hyaluronic acid to brighten, hydrate, and reverse photo-damage.',
      specifications: JSON.stringify({ 'Volume': '50ml / 1.7 fl oz', 'Skin Type': 'All skin types, sensitive safe', 'Certifications': 'Cruelty-Free, Vegan, Organic', 'Origin': 'Made in France' }),
      image_url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&auto=format&fit=crop&q=80']),
      featured: 1,
      trending: 1,
      seller_name: 'Botanica Herbarium'
    },
    {
      id: 'prod-beau-2',
      name: 'Oud Santal Luxury Eau de Parfum 100ml',
      sku: 'SKU-BEA-002',
      category_id: 'cat-beauty',
      subcategory: 'Fragrances',
      price: 135.00,
      original_price: 175.00,
      cost_price: 45.00,
      stock_quantity: 24,
      low_stock_threshold: 6,
      rating: 4.8,
      reviews_count: 132,
      description: 'An intoxicating blend of wild Cambodian oud, warm Mysore sandalwood, pink pepper, cardamom, and amber resin. 24% perfume oil concentration.',
      specifications: JSON.stringify({ 'Concentration': 'Eau de Parfum (24%)', 'Top Notes': 'Cardamom, Pink Pepper, Bergamot', 'Heart': 'Mysore Sandalwood, Orris', 'Base': 'Cambodian Oud, Amber' }),
      image_url: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1547887537-6158d64c35b3?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 1,
      seller_name: 'Botanica Herbarium'
    },
    {
      id: 'prod-beau-3',
      name: 'Ultrasonic Rose Quartz Sonic Facial Cleanser',
      sku: 'SKU-BEA-003',
      category_id: 'cat-beauty',
      subcategory: 'Tools',
      price: 68.00,
      original_price: 85.00,
      cost_price: 25.00,
      stock_quantity: 32,
      low_stock_threshold: 6,
      rating: 4.7,
      reviews_count: 88,
      description: 'Combines 8,000 SonicGlow pulsations per minute with heated rose quartz stone therapy to unclog pores and massage anti-aging serums into skin.',
      specifications: JSON.stringify({ 'Battery': 'Rechargeable USB-C (2 Months)', 'Waterproof': 'IPX7 Waterproof', 'Material': 'Ultra-Hygienic Silicone & Quartz', 'Speeds': '4 Modes' }),
      image_url: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Botanica Herbarium'
    },
    {
      id: 'prod-beau-4',
      name: 'Midnight Recovery Bio-Retinol Night Oil (30ml)',
      sku: 'SKU-BEA-004',
      category_id: 'cat-beauty',
      subcategory: 'Skincare',
      price: 54.00,
      original_price: 68.00,
      cost_price: 18.00,
      stock_quantity: 40,
      low_stock_threshold: 8,
      rating: 4.9,
      reviews_count: 175,
      description: 'Bakuchiol natural retinol alternative combined with cold-pressed rosehip seed oil and squalane to reduce fine lines without redness or peeling.',
      specifications: JSON.stringify({ 'Volume': '30ml / 1.0 fl oz', 'Key Actives': '1% Bakuchiol, Rosehip, Squalane', 'Texture': 'Lightweight Dry Oil', 'Cruelty Free': 'Yes' }),
      image_url: 'https://images.unsplash.com/photo-1608248597359-009761e065e1?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1608248597359-009761e065e1?w=800&auto=format&fit=crop&q=80']),
      featured: 1,
      trending: 0,
      seller_name: 'Botanica Herbarium'
    },
    {
      id: 'prod-beau-5',
      name: 'Luxury Matte Lipstick Velvet Trio Set',
      sku: 'SKU-BEA-005',
      category_id: 'cat-beauty',
      subcategory: 'Makeup',
      price: 42.00,
      original_price: 55.00,
      cost_price: 15.00,
      stock_quantity: 50,
      low_stock_threshold: 10,
      rating: 4.8,
      reviews_count: 190,
      description: 'Includes 3 bestselling shades (Nude Cashmere, Berry Royale, Rouge Noir). Infused with vitamin E and jojoba oil for 12-hour comfortable wear.',
      specifications: JSON.stringify({ 'Shades': '3 Lipsticks Included', 'Finish': 'Velvet Non-Drying Matte', 'Wear Time': '12 Hours', 'Formulation': 'Paraben & Sulfate Free' }),
      image_url: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 1,
      seller_name: 'Botanica Herbarium'
    },
    {
      id: 'prod-beau-6',
      name: 'Moroccan Argan & Keratin Hair Treatment Mask (250ml)',
      sku: 'SKU-BEA-006',
      category_id: 'cat-beauty',
      subcategory: 'Haircare',
      price: 38.00,
      original_price: 48.00,
      cost_price: 12.00,
      stock_quantity: 65,
      low_stock_threshold: 10,
      rating: 4.8,
      reviews_count: 240,
      description: 'Deep conditioning salon-grade hair mask enriched with authentic Moroccan argan oil and hydrolysed silk proteins to restore damaged cuticles.',
      specifications: JSON.stringify({ 'Volume': '250ml / 8.5 oz', 'Ingredients': 'Argan Oil, Keratin, Shea Butter', 'Scent': 'Amber & Vanilla', 'Sulfate-Free': 'Yes' }),
      image_url: 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Botanica Herbarium'
    },
    {
      id: 'prod-beau-7',
      name: 'Mineral Hydrating Gel-Cream Sunscreen SPF 50+',
      sku: 'SKU-BEA-007',
      category_id: 'cat-beauty',
      subcategory: 'Skincare',
      price: 32.00,
      original_price: 40.00,
      cost_price: 10.00,
      stock_quantity: 90,
      low_stock_threshold: 15,
      rating: 4.9,
      reviews_count: 360,
      description: 'Non-nano zinc oxide physical sunscreen that leaves zero white cast. Infused with centella asiatica and niacinamide for sensitive skin.',
      specifications: JSON.stringify({ 'SPF': 'Broad Spectrum SPF 50+ PA++++', 'Active': 'Zinc Oxide 18%', 'Finish': 'Natural Dewy', 'Reef Safe': 'Yes' }),
      image_url: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=800&auto=format&fit=crop&q=80']),
      featured: 1,
      trending: 0,
      seller_name: 'Botanica Herbarium'
    },
    {
      id: 'prod-beau-8',
      name: 'Wild French Lavender & Amber Aromatherapy Candle',
      sku: 'SKU-BEA-008',
      category_id: 'cat-beauty',
      subcategory: 'Wellness',
      price: 29.00,
      original_price: 36.00,
      cost_price: 9.00,
      stock_quantity: 48,
      low_stock_threshold: 8,
      rating: 4.7,
      reviews_count: 110,
      description: 'Hand-poured 100% natural soy wax candle scented with pure essential oils of Provençal lavender, tonka bean, and warm amber resin.',
      specifications: JSON.stringify({ 'Wax': '100% Natural Soy Wax', 'Burn Time': '55 Hours', 'Wick': 'Lead-Free Organic Cotton', 'Vessel': 'Matte Ceramic Jar' }),
      image_url: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1603006905003-be475563bc59?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Botanica Herbarium'
    },
    {
      id: 'prod-beau-9',
      name: 'Himalayan Pink Salt Detoxifying Body Polish',
      sku: 'SKU-BEA-009',
      category_id: 'cat-beauty',
      subcategory: 'Bodycare',
      price: 26.00,
      original_price: 34.00,
      cost_price: 8.00,
      stock_quantity: 55,
      low_stock_threshold: 10,
      rating: 4.8,
      reviews_count: 82,
      description: 'Mineral-rich Himalayan crystals blended with cold-pressed sweet almond oil and grapefruit essence to gently buff away dry skin.',
      specifications: JSON.stringify({ 'Weight': '350g / 12.3 oz', 'Key Ingredients': 'Pink Salt, Sweet Almond Oil', 'Fragrance': 'Ruby Grapefruit & Mint', 'Vegan': 'Yes' }),
      image_url: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Botanica Herbarium'
    },
    {
      id: 'prod-beau-10',
      name: 'Authentic Jade Roller & Sculpting Gua Sha Set',
      sku: 'SKU-BEA-010',
      category_id: 'cat-beauty',
      subcategory: 'Tools',
      price: 24.00,
      original_price: 32.00,
      cost_price: 7.00,
      stock_quantity: 70,
      low_stock_threshold: 12,
      rating: 4.7,
      reviews_count: 145,
      description: 'Carved from 100% natural Xiuyan jade stone. Promotes lymphatic drainage, relieves facial muscle tension, and improves blood circulation.',
      specifications: JSON.stringify({ 'Stone': '100% Genuine Natural Jade', 'Frame': 'Reinforced Welded Zinc Alloy', 'Noise-Free': 'Silicone Insert Roller', 'Case': 'Gift Box Included' }),
      image_url: 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 1,
      seller_name: 'Botanica Herbarium'
    },
    {
      id: 'prod-beau-11',
      name: 'Professional Tourmaline Ionic Hair Dryer',
      sku: 'SKU-BEA-011',
      category_id: 'cat-beauty',
      subcategory: 'Tools',
      price: 119.00,
      original_price: 149.00,
      cost_price: 52.00,
      stock_quantity: 18,
      low_stock_threshold: 4,
      rating: 4.8,
      reviews_count: 96,
      description: '1875W brushless motor dries hair 50% faster while negative ions seal cuticles to eliminate frizz and boost natural shine.',
      specifications: JSON.stringify({ 'Motor': '110,000 RPM Brushless', 'Heat Settings': '3 Heat / 2 Speed / Cool Shot', 'Attachments': 'Magnetic Diffuser & Nozzle', 'Weight': '420g Ultra-Light' }),
      image_url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Botanica Herbarium'
    },
    {
      id: 'prod-beau-12',
      name: 'Peppermint & Shea Hydrating Overnight Lip Mask',
      sku: 'SKU-BEA-012',
      category_id: 'cat-beauty',
      subcategory: 'Skincare',
      price: 18.00,
      original_price: 24.00,
      cost_price: 5.00,
      stock_quantity: 85,
      low_stock_threshold: 15,
      rating: 4.9,
      reviews_count: 310,
      description: 'Intense moisture therapy with murumuru butter, ceramides, and vitamin C. Melts into lips overnight to heal dry, chapped lips.',
      specifications: JSON.stringify({ 'Volume': '20g / 0.7 oz', 'Key Actives': 'Murumuru Butter, Ceramides', 'Scent': 'Cool Peppermint', 'Spatula Included': 'Yes' }),
      image_url: 'https://images.unsplash.com/photo-1587754256282-a11d04e3472d?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1587754256282-a11d04e3472d?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Botanica Herbarium'
    },

    // -------------------------------------------------------------
    // CATEGORY 5: SPORTS & OUTDOORS (12 ITEMS)
    // -------------------------------------------------------------
    {
      id: 'prod-spor-1',
      name: 'ApexPulse Pro Magnetic Resistance Rower',
      sku: 'SKU-SPT-001',
      category_id: 'cat-sports',
      subcategory: 'Gym Equipment',
      price: 649.00,
      original_price: 799.00,
      cost_price: 420.00,
      stock_quantity: 9,
      low_stock_threshold: 4,
      rating: 4.9,
      reviews_count: 87,
      description: 'Whisper-quiet magnetic fly-wheel with 32 levels of automated resistance, integrated workout app sync, foldable upright storage, and solid aluminum rail.',
      specifications: JSON.stringify({ 'Resistance': '32-level Silent Magnetic', 'Flywheel': '8kg Steel Balanced', 'Max User Weight': '160kg (350 lbs)', 'Dimensions': '205 x 52 x 88 cm' }),
      image_url: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80']),
      featured: 1,
      trending: 0,
      seller_name: 'Vanguard Athletics'
    },
    {
      id: 'prod-spor-2',
      name: 'Summit Carbon Trekking Pole & Bottle Set',
      sku: 'SKU-SPT-002',
      category_id: 'cat-sports',
      subcategory: 'Outdoor Gear',
      price: 75.00,
      original_price: 95.00,
      cost_price: 30.00,
      stock_quantity: 40,
      low_stock_threshold: 10,
      rating: 4.7,
      reviews_count: 94,
      description: 'Ultra-lightweight 100% 3K carbon fiber trekking poles with natural cork grips and double flick-locks. Includes 32oz vacuum insulated steel canteen.',
      specifications: JSON.stringify({ 'Material': '3K High-Modulus Carbon Fiber', 'Collapsed Length': '62 cm', 'Bottle Capacity': '32 oz (950 ml)', 'Weight': '190g per pole' }),
      image_url: 'https://images.unsplash.com/photo-1527525443983-6e60c75fff46?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1527525443983-6e60c75fff46?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 1,
      seller_name: 'Vanguard Athletics'
    },
    {
      id: 'prod-spor-3',
      name: 'Smart Precision Adjustable Dumbbells (5-52 lbs Pair)',
      sku: 'SKU-SPT-003',
      category_id: 'cat-sports',
      subcategory: 'Strength',
      price: 349.00,
      original_price: 420.00,
      cost_price: 190.00,
      stock_quantity: 14,
      low_stock_threshold: 4,
      rating: 4.9,
      reviews_count: 180,
      description: 'Single-dial quick weight adjustment replaces 15 sets of weights in one compact footprint. Heavy-duty laser-cut steel plates with anti-roll base.',
      specifications: JSON.stringify({ 'Weight Range': '5 to 52.5 lbs per dumbbell', 'Increments': '2.5 lb adjustments', 'Plates': 'Thermoplastic Coated Steel', 'Base Trays': 'Included' }),
      image_url: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=800&auto=format&fit=crop&q=80']),
      featured: 1,
      trending: 1,
      seller_name: 'Vanguard Athletics'
    },
    {
      id: 'prod-spor-4',
      name: 'EcoGrip 6mm Natural Tree Rubber Yoga Mat',
      sku: 'SKU-SPT-004',
      category_id: 'cat-sports',
      subcategory: 'Yoga & Pilates',
      price: 58.00,
      original_price: 75.00,
      cost_price: 22.00,
      stock_quantity: 36,
      low_stock_threshold: 8,
      rating: 4.8,
      reviews_count: 124,
      description: 'Biodegradable natural tree rubber with sweat-activated non-slip polyurethane top coat and laser-etched alignment guides.',
      specifications: JSON.stringify({ 'Material': 'Natural Rubber + Polyurethane', 'Thickness': '6mm High-Density', 'Dimensions': '72 x 26 inches (183x66cm)', 'Carry Strap': 'Included' }),
      image_url: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Vanguard Athletics'
    },
    {
      id: 'prod-spor-5',
      name: 'HydrationFlask 32oz Vacuum Insulated Bottle',
      sku: 'SKU-SPT-005',
      category_id: 'cat-sports',
      subcategory: 'Hydration',
      price: 36.00,
      original_price: 45.00,
      cost_price: 12.00,
      stock_quantity: 60,
      low_stock_threshold: 12,
      rating: 4.9,
      reviews_count: 450,
      description: 'Double-wall vacuum insulation keeps ice cold for up to 24 hours or steaming hot for 12 hours. Pro-grade 18/8 stainless steel.',
      specifications: JSON.stringify({ 'Capacity': '32 oz / 946 ml', 'Insulation': 'TempShield Vacuum', 'Material': '18/8 Food-Grade Stainless Steel', 'Lid': 'Leakproof Straw Cap' }),
      image_url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 1,
      seller_name: 'Vanguard Athletics'
    },
    {
      id: 'prod-spor-6',
      name: 'TrailMaster 4-Person Ultralight Weatherproof Tent',
      sku: 'SKU-SPT-006',
      category_id: 'cat-sports',
      subcategory: 'Camping',
      price: 210.00,
      original_price: 260.00,
      cost_price: 110.00,
      stock_quantity: 16,
      low_stock_threshold: 4,
      rating: 4.8,
      reviews_count: 78,
      description: 'Ripstop silicone-coated nylon with 3000mm hydrostatic waterproof rating, dual vestibules for gear storage, and color-coded DAC aluminum poles.',
      specifications: JSON.stringify({ 'Capacity': '4 Persons', 'Weight': '2.6 kg (5.7 lbs)', 'Waterproof': '3000mm Polyurethane Rainfly', 'Setup Time': '< 5 Minutes' }),
      image_url: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Vanguard Athletics'
    },
    {
      id: 'prod-spor-7',
      name: 'GarminEdge Smart Cycling GPS Navigation Computer',
      sku: 'SKU-SPT-007',
      category_id: 'cat-sports',
      subcategory: 'Cycling',
      price: 189.00,
      original_price: 230.00,
      cost_price: 110.00,
      stock_quantity: 18,
      low_stock_threshold: 4,
      rating: 4.7,
      reviews_count: 62,
      description: 'Turn-by-turn cycling navigation with elevation profiles, live incident detection alerts, ANT+/Bluetooth cadence sensor support, and 24-hr battery.',
      specifications: JSON.stringify({ 'Display': '2.6" Sunlight-Readable Color', 'Battery': 'Up to 24 Hours in GPS Mode', 'Connectivity': 'ANT+, BLE, Wi-Fi', 'Waterproof': 'IPX7' }),
      image_url: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Vanguard Athletics'
    },
    {
      id: 'prod-spor-8',
      name: 'ProGrip Genuine Leather Boxing Gloves (14 oz)',
      sku: 'SKU-SPT-008',
      category_id: 'cat-sports',
      subcategory: 'Combat',
      price: 69.00,
      original_price: 85.00,
      cost_price: 28.00,
      stock_quantity: 28,
      low_stock_threshold: 6,
      rating: 4.8,
      reviews_count: 110,
      description: 'Handcrafted cowhide leather with 4-layer multi-density foam shock absorption, anatomical thumb lock, and extra-wide hook-and-loop wrist wrap.',
      specifications: JSON.stringify({ 'Weight': '14 oz (Sparring / Bag)', 'Leather': '100% Genuine Top-Grain', 'Foam': 'Quad-Layer EVA Padding', 'Closure': 'Quick-Tie Velcro Strap' }),
      image_url: 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Vanguard Athletics'
    },
    {
      id: 'prod-spor-9',
      name: 'DeepTissue Percussive Muscle Massage Gun',
      sku: 'SKU-SPT-009',
      category_id: 'cat-sports',
      subcategory: 'Recovery',
      price: 119.00,
      original_price: 159.00,
      cost_price: 52.00,
      stock_quantity: 25,
      low_stock_threshold: 5,
      rating: 4.9,
      reviews_count: 230,
      description: '16mm amplitude with 3200 RPM high-torque brushless motor delivering deep myofascial relief. 6 interchangeable heads and hard travel case.',
      specifications: JSON.stringify({ 'Amplitude': '16mm Deep Percussive', 'Speeds': '5 Calibrated Speeds (1750-3200 RPM)', 'Noise Level': '< 45 dB', 'Battery': '6 Hours Continuous' }),
      image_url: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=800&auto=format&fit=crop&q=80']),
      featured: 1,
      trending: 0,
      seller_name: 'Vanguard Athletics'
    },
    {
      id: 'prod-spor-10',
      name: '45L Tactical Waterproof Outdoor Molle Backpack',
      sku: 'SKU-SPT-010',
      category_id: 'cat-sports',
      subcategory: 'Outdoor Gear',
      price: 89.00,
      original_price: 115.00,
      cost_price: 36.00,
      stock_quantity: 34,
      low_stock_threshold: 6,
      rating: 4.8,
      reviews_count: 140,
      description: '900D water-resistant Oxford fabric with laser-cut MOLLE webbing, 180-degree flat opening, hydration bladder port, and ventilated back padding.',
      specifications: JSON.stringify({ 'Capacity': '45 Liters', 'Fabric': '900D High-Density Oxford', 'Zippers': 'Paracord YKK Heavy Duty', 'Compartments': '5 Main Utility Pockets' }),
      image_url: 'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Vanguard Athletics'
    },
    {
      id: 'prod-spor-11',
      name: 'High-Speed Aluminum Bearing Jump Rope',
      sku: 'SKU-SPT-011',
      category_id: 'cat-sports',
      subcategory: 'Cardio',
      price: 22.00,
      original_price: 30.00,
      cost_price: 7.00,
      stock_quantity: 65,
      low_stock_threshold: 12,
      rating: 4.7,
      reviews_count: 180,
      description: 'Dual ball-bearing rotation system delivers effortless 360-degree rotation for double-unders without cable tangling or resistance.',
      specifications: JSON.stringify({ 'Cable': '3m Coated Steel Wire', 'Handles': 'Knurled Aircraft Aluminum', 'Bearings': 'Double 360 Ball Bearings', 'Adjustable': 'Yes, No Tools Needed' }),
      image_url: 'https://images.unsplash.com/photo-1598971861713-54ad16a7e72e?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1598971861713-54ad16a7e72e?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Vanguard Athletics'
    },
    {
      id: 'prod-spor-12',
      name: 'Heavy-Duty Loop Resistance Exercise Bands 5-Set',
      sku: 'SKU-SPT-012',
      category_id: 'cat-sports',
      subcategory: 'Strength',
      price: 28.00,
      original_price: 38.00,
      cost_price: 9.00,
      stock_quantity: 50,
      low_stock_threshold: 10,
      rating: 4.8,
      reviews_count: 215,
      description: '100% natural Malaysian latex bands offering 10 to 150 lbs of stackable resistance. Includes handles, door anchor, and carry pouch.',
      specifications: JSON.stringify({ 'Material': '100% Eco-Friendly Natural Latex', 'Levels': '5 Resistance Levels (10 to 50 lbs each)', 'Accessories': 'Handles, Ankle Straps, Anchor', 'Warranty': 'Lifetime' }),
      image_url: 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Vanguard Athletics'
    },

    // -------------------------------------------------------------
    // CATEGORY 6: GOURMET & GROCERIES (12 ITEMS)
    // -------------------------------------------------------------
    {
      id: 'prod-groc-1',
      name: 'Single-Origin Ethiopian Yirgacheffe Roast (1kg)',
      sku: 'SKU-GRO-001',
      category_id: 'cat-groceries',
      subcategory: 'Coffee & Tea',
      price: 32.50,
      original_price: 38.00,
      cost_price: 16.00,
      stock_quantity: 65,
      low_stock_threshold: 12,
      rating: 4.9,
      reviews_count: 512,
      description: 'Washed heirloom Arabica beans harvested at 2,000m altitude. Tasting notes of bergamot, jasmine florals, and bright lemon candy sweetness.',
      specifications: JSON.stringify({ 'Roast Level': 'Medium Light', 'Altitude': '1,950m - 2,150m', 'Process': 'Washed & Sun-Dried', 'Weight': '1000g (2.2 lbs)' }),
      image_url: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=800&auto=format&fit=crop&q=80']),
      featured: 1,
      trending: 1,
      seller_name: 'BeanCraft Roasters'
    },
    {
      id: 'prod-groc-2',
      name: 'Artisan Cold-Pressed Extra Virgin Olive Oil (500ml)',
      sku: 'SKU-GRO-002',
      category_id: 'cat-groceries',
      subcategory: 'Oils & Vinegar',
      price: 28.00,
      original_price: 34.00,
      cost_price: 12.00,
      stock_quantity: 50,
      low_stock_threshold: 10,
      rating: 4.8,
      reviews_count: 140,
      description: 'First cold extraction of handpicked Koroneiki olives from the hills of Crete. Acidity below 0.2%, rich in polyphenol antioxidants.',
      specifications: JSON.stringify({ 'Acidity': '< 0.2%', 'Harvest': 'Single Estate First Press', 'Bottle': 'UV-Shielded Dark Glass', 'Origin': 'Crete, Greece' }),
      image_url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Mediterranean Grove'
    },
    {
      id: 'prod-groc-3',
      name: 'Ceremonial Grade Uji Japanese Matcha Tin (100g)',
      sku: 'SKU-GRO-003',
      category_id: 'cat-groceries',
      subcategory: 'Coffee & Tea',
      price: 44.00,
      original_price: 55.00,
      cost_price: 18.00,
      stock_quantity: 42,
      low_stock_threshold: 8,
      rating: 4.9,
      reviews_count: 280,
      description: 'First-harvest shade-grown Tencha leaves from Uji, Kyoto. Stone-ground slowly into vibrant emerald powder with rich umami and zero bitterness.',
      specifications: JSON.stringify({ 'Grade': 'Ceremonial First Harvest', 'Origin': 'Uji, Kyoto, Japan', 'Weight': '100g Airtight Tin', 'Tasting Notes': 'Sweet Cream, Mellow Umami' }),
      image_url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=800&auto=format&fit=crop&q=80']),
      featured: 1,
      trending: 0,
      seller_name: 'Kyoto Tea Merchants'
    },
    {
      id: 'prod-groc-4',
      name: 'Raw Unfiltered New Zealand Manuka Honey MGO 400+',
      sku: 'SKU-GRO-004',
      category_id: 'cat-groceries',
      subcategory: 'Pantry',
      price: 52.00,
      original_price: 65.00,
      cost_price: 24.00,
      stock_quantity: 35,
      low_stock_threshold: 6,
      rating: 4.9,
      reviews_count: 195,
      description: '100% pure monofloral New Zealand Manuka honey tested and certified for minimum 400mg/kg methylglyoxal (MGO) content.',
      specifications: JSON.stringify({ 'Rating': 'MGO 400+ (UMF 13+)', 'Weight': '250g / 8.8 oz', 'Purity': '100% Raw Monofloral', 'Origin': 'New Zealand Remote Bush' }),
      image_url: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 1,
      seller_name: 'Mediterranean Grove'
    },
    {
      id: 'prod-groc-5',
      name: 'Modena 12-Year Aged Traditional Balsamic Vinegar (250ml)',
      sku: 'SKU-GRO-005',
      category_id: 'cat-groceries',
      subcategory: 'Oils & Vinegar',
      price: 38.00,
      original_price: 48.00,
      cost_price: 15.00,
      stock_quantity: 28,
      low_stock_threshold: 5,
      rating: 4.8,
      reviews_count: 90,
      description: 'Aged through a battery of oak, chestnut, cherry, and ash barrels in Modena, Italy. Thick, syrupy glaze with complex wood-infused acidity.',
      specifications: JSON.stringify({ 'Aging': '12 Years Traditional', 'Region': 'Modena, Italy (PGI)', 'Volume': '250ml Wax-Sealed', 'Density': '1.34 High Viscosity' }),
      image_url: 'https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Mediterranean Grove'
    },
    {
      id: 'prod-groc-6',
      name: 'Artisanal 72% Dark Chocolate Fleur de Sel Truffles Box',
      sku: 'SKU-GRO-006',
      category_id: 'cat-groceries',
      subcategory: 'Sweets',
      price: 26.00,
      original_price: 32.00,
      cost_price: 9.00,
      stock_quantity: 45,
      low_stock_threshold: 8,
      rating: 4.9,
      reviews_count: 220,
      description: '16 handcrafted ganache truffles made with single-origin Ecuadorian Arriba Nacional cacao and sprinkled with French Guérande sea salt.',
      specifications: JSON.stringify({ 'Count': '16 Pieces Hand-Rolled', 'Cacao': '72% Single Origin Ecuador', 'Allergens': 'Contains Dairy', 'Packaging': 'Foil Embossed Gift Box' }),
      image_url: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 1,
      seller_name: 'BeanCraft Roasters'
    },
    {
      id: 'prod-groc-7',
      name: 'Himalayan Pink Fine Crystal Culinary Rock Salt (1kg)',
      sku: 'SKU-GRO-007',
      category_id: 'cat-groceries',
      subcategory: 'Pantry',
      price: 14.00,
      original_price: 18.00,
      cost_price: 4.00,
      stock_quantity: 80,
      low_stock_threshold: 15,
      rating: 4.8,
      reviews_count: 145,
      description: '100% natural unrefined ancient rock salt mined from Khewra salt mines. Contains 84 trace minerals with zero additives or anti-caking agents.',
      specifications: JSON.stringify({ 'Weight': '1000g (2.2 lbs)', 'Purity': '100% Unrefined', 'Grain': 'Fine Shaker Grade', 'Origin': 'Punjab, Pakistan' }),
      image_url: 'https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Mediterranean Grove'
    },
    {
      id: 'prod-groc-8',
      name: 'Organic Roasted Spanish Marcona Almonds (500g)',
      sku: 'SKU-GRO-008',
      category_id: 'cat-groceries',
      subcategory: 'Pantry',
      price: 19.50,
      original_price: 25.00,
      cost_price: 7.50,
      stock_quantity: 50,
      low_stock_threshold: 10,
      rating: 4.8,
      reviews_count: 130,
      description: 'Known as the Queen of Almonds. Gently fried in Spanish olive oil and tossed with Mediterranean sea salt for an exceptionally sweet, creamy crunch.',
      specifications: JSON.stringify({ 'Weight': '500g Resealable Pouch', 'Variety': 'Authentic Spanish Marcona', 'Prep': 'Olive Oil Fried & Salted', 'Origin': 'Valencia, Spain' }),
      image_url: 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Mediterranean Grove'
    },
    {
      id: 'prod-groc-9',
      name: 'Single-Estate Darjeeling First Flush Loose Leaf Tea (100g)',
      sku: 'SKU-GRO-009',
      category_id: 'cat-groceries',
      subcategory: 'Coffee & Tea',
      price: 24.00,
      original_price: 30.00,
      cost_price: 9.00,
      stock_quantity: 40,
      low_stock_threshold: 8,
      rating: 4.9,
      reviews_count: 85,
      description: 'The Champagne of Teas. Harvested in early spring from the foothills of the Himalayas. Floral muscatel notes with vibrant golden amber liquor.',
      specifications: JSON.stringify({ 'Flush': 'Spring First Flush', 'Estate': 'Castleton Tea Estate, Darjeeling', 'Weight': '100g Loose Leaf', 'Caffeine': 'Medium' }),
      image_url: 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1597481499750-3e6b22637e12?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Kyoto Tea Merchants'
    },
    {
      id: 'prod-groc-10',
      name: 'Pure Grade-A Canadian Amber Rich Maple Syrup (500ml)',
      sku: 'SKU-GRO-010',
      category_id: 'cat-groceries',
      subcategory: 'Pantry',
      price: 22.00,
      original_price: 28.00,
      cost_price: 8.50,
      stock_quantity: 60,
      low_stock_threshold: 12,
      rating: 4.9,
      reviews_count: 310,
      description: 'Tapped from wild sugar maples in Quebec. 100% pure with no corn syrup or preservatives. Rich, buttery caramel undertones.',
      specifications: JSON.stringify({ 'Grade': 'Grade A Amber Rich Taste', 'Volume': '500ml Glass Flask', 'Ingredients': '100% Pure Maple Tree Sap', 'Origin': 'Quebec, Canada' }),
      image_url: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 1,
      seller_name: 'Mediterranean Grove'
    },
    {
      id: 'prod-groc-11',
      name: 'White Truffle Infused Finishing Olive Oil (250ml)',
      sku: 'SKU-GRO-011',
      category_id: 'cat-groceries',
      subcategory: 'Oils & Vinegar',
      price: 34.00,
      original_price: 42.00,
      cost_price: 13.00,
      stock_quantity: 30,
      low_stock_threshold: 6,
      rating: 4.8,
      reviews_count: 98,
      description: 'Infused with genuine Italian white truffles from Alba, Piedmont. Perfect for finishing handmade pastas, risottos, and artisan pizza.',
      specifications: JSON.stringify({ 'Truffle': 'Tuber Magnatum Pico (White Truffle)', 'Base': 'Extra Virgin Olive Oil', 'Volume': '250ml', 'Origin': 'Piedmont, Italy' }),
      image_url: 'https://images.unsplash.com/photo-1471193945509-9ad0617afabf?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1471193945509-9ad0617afabf?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'Mediterranean Grove'
    },
    {
      id: 'prod-groc-12',
      name: 'Gourmet Whole Madagascar Bourbon Vanilla Beans (10 Pods)',
      sku: 'SKU-GRO-012',
      category_id: 'cat-groceries',
      subcategory: 'Pantry',
      price: 29.00,
      original_price: 36.00,
      cost_price: 11.00,
      stock_quantity: 45,
      low_stock_threshold: 8,
      rating: 4.9,
      reviews_count: 175,
      description: 'Grade-A gourmet plump vanilla beans measuring 16-18cm. Packed with fragrant caviar seeds for artisanal baking, ice creams, and extracts.',
      specifications: JSON.stringify({ 'Quantity': '10 Whole Pods (A-Grade)', 'Length': '16-18 cm Plump', 'Moisture': '30-35%', 'Packaging': 'Vacuum Sealed Glass Tube' }),
      image_url: 'https://images.unsplash.com/photo-1506368249639-73a05d6f6488?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1506368249639-73a05d6f6488?w=800&auto=format&fit=crop&q=80']),
      featured: 0,
      trending: 0,
      seller_name: 'BeanCraft Roasters'
    }
  ];

  for (const prod of products) {
    insertProduct.run(
      prod.id, prod.name, prod.sku, prod.category_id, prod.subcategory,
      prod.price, prod.original_price, prod.cost_price, prod.stock_quantity,
      prod.low_stock_threshold, prod.rating, prod.reviews_count, prod.description,
      prod.specifications, prod.image_url, prod.gallery, prod.featured, prod.trending,
      prod.seller_name
    );
  }

  // 3. Seed Coupons
  const insertCoupon = db.prepare(`
    INSERT OR REPLACE INTO coupons (code, discount_percent, discount_amount, min_spend, description, active)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const coupons = [
    { code: 'SAVE10', discount_percent: 10, discount_amount: null, min_spend: 50, description: '10% off on orders above $50' },
    { code: 'WELCOME20', discount_percent: 20, discount_amount: null, min_spend: 100, description: '20% off for first-time shoppers' },
    { code: 'FLAT50', discount_percent: null, discount_amount: 50, min_spend: 250, description: 'Flat $50 discount on orders above $250' }
  ];

  for (const c of coupons) {
    insertCoupon.run(c.code, c.discount_percent, c.discount_amount, c.min_spend, c.description, 1);
  }

  // 4. Seed Pre-Existing Realistic Orders with Complete Tracking Events
  seedSampleOrders();
  console.log(`Seeding finished successfully! Total products seeded: ${products.length} across ${categories.length} categories.`);
}

function seedSampleOrders() {
  const insertOrder = db.prepare(`
    INSERT OR REPLACE INTO orders (
      id, customer_name, customer_email, customer_phone, shipping_address,
      subtotal, discount, discount_code, shipping_fee, tax, total_amount,
      payment_method, payment_status, order_status, carrier, tracking_number,
      estimated_delivery, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertOrderItem = db.prepare(`
    INSERT OR REPLACE INTO order_items (
      id, order_id, product_id, product_name, product_sku, product_image,
      category_id, unit_price, quantity, total_price
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertTrackingEvent = db.prepare(`
    INSERT OR REPLACE INTO order_tracking_events (
      id, order_id, status, location, timestamp, description, completed
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const insertInventoryLog = db.prepare(`
    INSERT OR REPLACE INTO inventory_logs (
      id, product_id, product_name, sku, change_type, quantity_change,
      quantity_after, reference_id, notes, timestamp
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertActivityLog = db.prepare(`
    INSERT OR REPLACE INTO activity_logs (
      id, event_type, actor, description, metadata, timestamp
    ) VALUES (?, ?, ?, ?, ?, ?)
  `);

  // Order 1: Delivered
  const ord1Id = 'ORD-89412';
  const ord1Trk = 'TRK-FX-89412351';
  insertOrder.run(
    ord1Id,
    'Sophia Martinez',
    'sophia.m@example.com',
    '+1 (555) 234-5678',
    JSON.stringify({ street: '742 Evergreen Terrace', city: 'Springfield', state: 'IL', zip: '62704', country: 'United States' }),
    199.99,
    20.00,
    'SAVE10',
    0.00,
    14.40,
    194.39,
    'Credit Card (Visa ending in 4242)',
    'paid',
    'delivered',
    'FedEx Express Priority',
    ord1Trk,
    'Delivered on Oct 19, 2026',
    '2026-10-17 09:15:00',
    '2026-10-19 14:32:00'
  );

  insertOrderItem.run(
    'item-1',
    ord1Id,
    'prod-elec-1',
    'Nova Pro Wireless ANC Headphones',
    'SKU-AUD-001',
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
    'cat-electronics',
    199.99,
    1,
    199.99
  );

  const ord1Events = [
    { id: 'evt-101', status: 'Order Placed', location: 'Online Store Checkout', time: '2026-10-17 09:15:00', desc: 'Order received and verified successfully.' },
    { id: 'evt-102', status: 'Payment Verified', location: 'Stripe Gateway', time: '2026-10-17 09:16:10', desc: 'Payment of $194.39 confirmed via Visa **4242.' },
    { id: 'evt-103', status: 'Warehouse Packed', location: 'Main Fulfillment Hub, Chicago IL', time: '2026-10-17 14:20:00', desc: 'Item scanned, packaged in secure eco-box with tracking tag.' },
    { id: 'evt-104', status: 'Handed to Carrier', location: 'FedEx Facility, O\'Hare Airport Hub', time: '2026-10-18 04:12:00', desc: 'Carrier received package into line-haul transit.' },
    { id: 'evt-105', status: 'In Transit', location: 'Regional Sorting Facility, Springfield IL', time: '2026-10-18 20:45:00', desc: 'Scanned through automated sorter unit #4.' },
    { id: 'evt-106', status: 'Out for Delivery', location: 'Springfield Local Delivery Hub', time: '2026-10-19 08:30:00', desc: 'Package loaded on delivery truck with courier Mike T.' },
    { id: 'evt-107', status: 'Delivered', location: 'Front Porch / Resident', time: '2026-10-19 14:32:00', desc: 'Delivered and signed by Sophia Martinez.' }
  ];

  for (const e of ord1Events) {
    insertTrackingEvent.run(e.id, ord1Id, e.status, e.location, e.time, e.desc, 1);
  }

  // Order 2: In Transit / Out for Delivery
  const ord2Id = 'ORD-76239';
  const ord2Trk = 'TRK-DHL-76239108';
  insertOrder.run(
    ord2Id,
    'David Chen',
    'david.c@example.com',
    '+1 (555) 891-2345',
    JSON.stringify({ street: '1204 Pine Street, Apt 3B', city: 'Seattle', state: 'WA', zip: '98101', country: 'United States' }),
    535.99,
    0.00,
    null,
    15.00,
    42.88,
    593.87,
    'UPI / Instant Pay',
    'paid',
    'out_for_delivery',
    'DHL Express Worldwide',
    ord2Trk,
    'Today by 6:00 PM',
    '2026-10-19 11:22:00',
    '2026-10-20 09:00:00'
  );

  insertOrderItem.run(
    'item-2a',
    ord2Id,
    'prod-home-1',
    'BaristaTouch Precision Espresso Machine',
    'SKU-HOM-001',
    'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=800&auto=format&fit=crop&q=80',
    'cat-home',
    489.99,
    1,
    489.99
  );
  insertOrderItem.run(
    'item-2b',
    ord2Id,
    'prod-beau-1',
    'Botanical Radiance Vitamin C Serum',
    'SKU-BEA-001',
    'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&auto=format&fit=crop&q=80',
    'cat-beauty',
    46.00,
    1,
    46.00
  );

  const ord2Events = [
    { id: 'evt-201', status: 'Order Placed', location: 'Online Store Checkout', time: '2026-10-19 11:22:00', desc: 'Customer placed order with express delivery.' },
    { id: 'evt-202', status: 'Payment Verified', location: 'Instant Bank Gateway', time: '2026-10-19 11:23:05', desc: 'Payment verified and settled.' },
    { id: 'evt-203', status: 'Warehouse Packed', location: 'Seattle Fulfillment Center', time: '2026-10-19 16:40:00', desc: 'Palletized and tagged with DHL Express barcoding.' },
    { id: 'evt-204', status: 'Handed to Carrier', location: 'DHL Express Service Point', time: '2026-10-19 19:10:00', desc: 'Consignment processed at terminal.' },
    { id: 'evt-205', status: 'Out for Delivery', location: 'Downtown Seattle Route #18', time: '2026-10-20 08:45:00', desc: 'Courier on vehicle for delivery to destination address.' }
  ];

  for (const e of ord2Events) {
    insertTrackingEvent.run(e.id, ord2Id, e.status, e.location, e.time, e.desc, 1);
  }

  // Pre-seed Inventory Logs
  insertInventoryLog.run('inv-1', 'prod-elec-1', 'Nova Pro Wireless ANC Headphones', 'SKU-AUD-001', 'order_sale', -1, 42, ord1Id, 'Deducted for Customer Order ORD-89412', '2026-10-17 09:15:00');
  insertInventoryLog.run('inv-2', 'prod-home-1', 'BaristaTouch Precision Espresso Machine', 'SKU-HOM-001', 'order_sale', -1, 12, ord2Id, 'Deducted for Customer Order ORD-76239', '2026-10-19 11:22:00');
  insertInventoryLog.run('inv-3', 'prod-beau-1', 'Botanical Radiance Vitamin C Serum', 'SKU-BEA-001', 'order_sale', -1, 80, ord2Id, 'Deducted for Customer Order ORD-76239', '2026-10-19 11:22:00');
  insertInventoryLog.run('inv-4', 'prod-elec-3', 'Titan Horizon Smartwatch', 'SKU-WTC-003', 'manual_restock', +10, 14, 'PO-2026-09', 'Stock batch received from manufacturer', '2026-10-15 10:00:00');

  // Pre-seed Activity Logs
  insertActivityLog.run('act-1', 'ORDER_PLACED', 'Customer: Sophia Martinez', 'Placed order ORD-89412 for $194.39', JSON.stringify({ orderId: ord1Id, total: 194.39 }), '2026-10-17 09:15:00');
  insertActivityLog.run('act-2', 'STATUS_UPDATED', 'FedEx Courier', 'Order ORD-89412 marked DELIVERED', JSON.stringify({ orderId: ord1Id, status: 'delivered' }), '2026-10-19 14:32:00');
  insertActivityLog.run('act-3', 'ORDER_PLACED', 'Customer: David Chen', 'Placed order ORD-76239 for $593.87', JSON.stringify({ orderId: ord2Id, total: 593.87 }), '2026-10-19 11:22:00');
  insertActivityLog.run('act-4', 'STATUS_UPDATED', 'DHL Express Dispatcher', 'Order ORD-76239 dispatched for OUT_FOR_DELIVERY', JSON.stringify({ orderId: ord2Id, status: 'out_for_delivery' }), '2026-10-20 08:45:00');
}

export default db;
