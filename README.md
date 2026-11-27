# OmniRetail — Fully-Fledged E-Commerce & Logistics Tracking Platform

A modern, full-stack e-commerce web platform engineered for multi-category retailing and consumer buying, backed by real-time inventory synchronization, automated stock movement audit logs, and an interactive milestone logistics tracking engine.

---

## 🌟 Key Features

### 🛍️ 1. Customer Buying & Storefront Experience
- **6 Curated Categories**:
  - ⚡ *Electronics & Tech*
  - 👗 *Fashion & Apparel*
  - 🏡 *Home & Living*
  - 🌿 *Beauty & Wellness*
  - 🚴 *Sports & Outdoors*
  - ☕ *Gourmet & Groceries*
- **Search & Intelligent Filtering**:
  - Instant live keyword search across item titles, SKUs, subcategories, and descriptions.
  - Price range slider/inputs (Min / Max).
  - "In Stock Only" toggle filter.
  - Sorting by: Featured, Price (Low to High), Price (High to Low), Top Rated, Newest.
- **Product Showcase**:
  - High-resolution multi-angle image gallery preview.
  - Live warehouse stock meters (`In Stock`, `Only X Left in Stock!`, `Out of Stock`).
  - Discount tags (`% OFF`), original strikethrough prices, SKU codes, and verified reviews.
  - Quick View modal with complete technical specification breakdown and inventory audit logs.
- **Shopping Cart & Checkout**:
  - Slide-out Cart Drawer with real-time subtotal, 8% tax calculation, and free shipping progress meter (Free over $150).
  - Coupon redemption engine (Try `WELCOME20` for 20% off or `SAVE10` for 10% off).
  - Multi-step secure checkout with address capture and mock payment gateway simulation (Credit Card, UPI, COD).
  - Celebratory confetti on order placement with auto-generated Order ID and carrier tracking number.
- **Wishlist**:
  - Persistent localStorage-backed wishlist with instant transfer to shopping cart.

---

### 📦 2. Public Live Shipment & Order Tracking
- **Interactive Tracking Center**:
  - Search any shipment by **Order ID** (e.g. `ORD-76239`, `ORD-89412`) or **Tracking Number** (e.g. `TRK-DHL-76239108`, `TRK-FX-89412351`).
  - 5-stage visual progress tracker:
    1. *Order Placed*
    2. *Processing / Packed*
    3. *Shipped / Handed to Carrier*
    4. *Out for Delivery*
    5. *Delivered*
  - Assigned Carrier (FedEx Express, DHL Worldwide, UPS Next Day) with live ETA.
  - Chronological checkpoint history with timestamp, hub/sorting facility location, and status descriptions.
  - Full items summary with thumbnail photos and destination shipping address.

---

### 🏢 3. Retailer & Fulfillment Operations Portal
Switch seamlessly to the Retailer Portal using the top header toggle switch.
- **Executive Operations Dashboard**:
  - Real-time KPIs: Gross Revenue, Total Orders, Average Order Value, Warehouse Units, and Low Stock Alerts.
  - Category revenue distribution graphs with sales velocity.
  - Live order lifecycle stage distribution.
  - Top 5 best-selling products by quantity and revenue volume.
- **Catalog & Inventory Management**:
  - Full searchable table of products with SKU, retail price, cost price, and stock levels.
  - **Quick Restock Action**: Restock units on-the-fly with vendor notes, automatically creating an immutable inventory audit log.
  - **Add New Product Modal**: Upload photo URLs, set category, subcategory, custom SKU, pricing, low stock threshold, and technical specifications.
- **Order Fulfillment & Logistics Dispatch**:
  - View all customer orders with customer details, items, totals, and payment status.
  - One-click status transitions (`Placed` &rarr; `Processing` &rarr; `Shipped` &rarr; `Out for Delivery` &rarr; `Delivered` &rarr; `Cancelled`).
  - **Append Custom Milestones**: Add facility locations and driver notes directly to the customer's live tracking stream.
  - Order cancellation automatically restocks inventory and logs the return in the audit ledger.
- **Backend Inventory Movement Ledger**:
  - Comprehensive audit trail recording every inventory alteration:
    - `order_sale`: Negative unit deduction on purchase linked to Order ID.
    - `manual_restock`: Inbound warehouse inventory addition.
    - `order_cancellation`: Restored units on cancelled orders.
- **Live System Activity Feed**:
  - Chronological timeline tracking all events (orders, status changes, product additions, restocks).

---

## 🏗️ Architecture & Tech Stack

- **Frontend**:
  - [React 19](https://react.dev/) + [Vite](https://vitejs.dev/)
  - [Tailwind CSS v4](https://tailwindcss.com/)
  - [Lucide React Icons](https://lucide.dev/)
  - [Canvas Confetti](https://www.npmjs.com/package/canvas-confetti)
- **Backend**:
  - [Node.js](https://nodejs.org/) & [Express 5](https://expressjs.com/)
  - [Better-SQLite3](https://github.com/WiseLibs/better-sqlite3) (Embedded relational database with WAL mode)
  - Atomic transactions for order placement, stock verification, and audit logging.

---

## 🚀 Getting Started

### 1. Installation
All dependencies are already installed in root and client. If installing afresh:
```bash
npm install
cd client && npm install && cd ..
```

### 2. Running the Full Stack (Single Command)
```bash
npm run dev
```
- **Backend API**: `http://localhost:5000`
- **Frontend Storefront**: `http://localhost:5173`

### 3. Individual Service Commands
```bash
npm run server   # Runs the Express backend on port 5000
npm run client   # Runs the Vite frontend on port 5173
npm run build    # Builds client for production
```

---

## 📡 API Reference Overview

| Endpoint | Method | Description |
| `/api/auth/login` | POST | Authenticate admin dispatcher & generate session JWT |
| `/api/products` | GET | List products with category, price, search, and stock filters |
| `/api/products/:id` | GET | Single product details with specs and stock history |
| `/api/products` | POST | Retailer add new product to catalog |
| `/api/products/:id/restock` | POST | Add stock units & generate audit log |
| `/api/categories` | GET | List all categories with product counts |
| `/api/orders` | POST | Atomically validates stock, places order, deducts inventory, generates tracking ID |
| `/api/orders/track/:identifier` | GET | Public live tracking lookup by Order ID or Tracking Number |
| `/api/orders/:id/status` | PATCH | Advance order lifecycle status & add checkpoint |
| `/api/tracking/inventory` | GET | View historical inventory movement ledger |
| `/api/tracking/analytics` | GET | KPI metrics, revenue by category, and top products |
| `/api/coupons/apply` | POST | Validate and calculate coupon discount |

---

## 🏷️ Test Data & Demo Credentials

- **Admin Tracking & Dispatch Credentials**:
  - **Email**: `admin@omniretail.com`
  - **Password**: `admin123`
  - *(Alternatively, click the **"Auto Fill"** button in the Admin Login modal)*
- **Demo Promo Codes**:
  - `WELCOME20`: 20% discount on orders over $100
  - `SAVE10`: 10% discount on orders over $50
- **Pre-seeded Orders for Live Tracking**:
  - `ORD-89412` or `TRK-FX-89412351`: Delivered status with 7 chronological checkpoints.
  - `ORD-76239` or `TRK-DHL-76239108`: In Transit / Out for Delivery.

