const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

async function main() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const outDir = path.join(__dirname, 'docs', 'snapshots');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  console.log('Launching Chrome from:', chromePath);
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    defaultViewport: { width: 1366, height: 768 },
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1366, height: 768, deviceScaleFactor: 1.5 });

  console.log('1. Loading Storefront at http://localhost:5173...');
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1200));

  await page.screenshot({ path: path.join(outDir, '01_storefront_home.png') });
  console.log('Saved 01_storefront_home.png');

  // Scroll to product catalog
  await page.evaluate(() => {
    window.scrollBy(0, 520);
  });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(outDir, '02_catalog_products.png') });
  console.log('Saved 02_catalog_products.png');

  // Search "shoes"
  console.log('2. Testing Smart Synonym Search ("shoes")...');
  const searchInput = await page.$('input[placeholder*="Search"]');
  if (searchInput) {
    await searchInput.click();
    await searchInput.type('shoes');
    await new Promise(r => setTimeout(r, 1500));
    await page.screenshot({ path: path.join(outDir, '03_search_shoes.png') });
    console.log('Saved 03_search_shoes.png');
  }

  // Open Public Order Tracker
  console.log('3. Navigating to Public Order Tracker...');
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const b = buttons.find(btn => btn.textContent.includes('Track Order') || btn.textContent.includes('Track Any Shipment'));
    if (b) b.click();
  });
  await new Promise(r => setTimeout(r, 1500));

  // Fetch real order tracking number
  const trackingNumber = await page.evaluate(async () => {
    const res = await fetch('/api/orders').then(r => r.json());
    return res.data && res.data[0] ? res.data[0].tracking_number : 'TRK-TRK-84859212';
  });

  await page.evaluate((trk) => {
    const inp = document.querySelector('input[placeholder*="Enter Order ID"]');
    if (inp) {
      inp.value = trk;
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      const btns = Array.from(document.querySelectorAll('button'));
      const sub = btns.find(b => b.textContent.includes('Track Shipment'));
      if (sub) sub.click();
    }
  }, trackingNumber);
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(outDir, '04_public_order_tracker.png') });
  console.log('Saved 04_public_order_tracker.png');

  // Admin Login Modal
  console.log('4. Opening Admin Login Modal...');
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1000));
  
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const btn = btns.find(b => b.textContent.includes('Admin Login'));
    if (btn) btn.click();
  });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(outDir, '05_admin_login_modal.png') });
  console.log('Saved 05_admin_login_modal.png');

  // Perform Login
  console.log('Authenticating Admin...');
  await page.evaluate(async () => {
    // Fill credentials and click authenticate
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@omniretail.com', password: 'admin123' })
    }).then(r => r.json());

    if (res.success) {
      localStorage.setItem('omni_admin_token', res.token);
      localStorage.setItem('omni_admin_user', JSON.stringify(res.user));
    }
  });

  // Reload page to reflect authenticated state and switch view to retailer portal
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1000));
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const retailerBtn = btns.find(b => b.textContent.includes('Admin & Logistics'));
    if (retailerBtn) retailerBtn.click();
  });
  await new Promise(r => setTimeout(r, 2000));

  // Operations Dashboard
  console.log('5. Capturing Retailer Operations Dashboard...');
  await page.screenshot({ path: path.join(outDir, '06_admin_operations_dashboard.png') });
  console.log('Saved 06_admin_operations_dashboard.png');

  // Click Store Activity Feed tab
  console.log('6. Navigating to Store Activity Feed...');
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const act = btns.find(b => b.textContent.includes('Store Activity Feed'));
    if (act) act.click();
  });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(outDir, '07_admin_activity_feed.png') });
  console.log('Saved 07_admin_activity_feed.png');

  // Click Order Fulfillment tab
  console.log('7. Navigating to Order Fulfillment & Dispatch...');
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const ord = btns.find(b => b.textContent.includes('Logistics & Tracking Dispatch'));
    if (ord) ord.click();
  });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(outDir, '08_order_fulfillment.png') });
  console.log('Saved 08_order_fulfillment.png');

  await browser.close();
  console.log('ALL SNAPSHOTS SUCCESSFULLY CAPTURED IN docs/snapshots/ !');
}

main().catch(err => {
  console.error('Snapshot capture error:', err);
  process.exit(1);
});
