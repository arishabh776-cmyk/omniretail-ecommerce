import express from 'express';
import db from '../db.js';

const router = express.Router();

// GET all active coupons
router.get('/', (req, res) => {
  try {
    const coupons = db.prepare('SELECT code, discount_percent, discount_amount, min_spend, description FROM coupons WHERE active = 1').all();
    res.json({ success: true, data: coupons });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST validate and apply coupon
router.post('/apply', (req, res) => {
  try {
    const { code, subtotal } = req.body;
    if (!code) {
      return res.status(400).json({ success: false, error: 'Coupon code is required' });
    }

    const cleanCode = code.trim().toUpperCase();
    const coupon = db.prepare('SELECT * FROM coupons WHERE code = ? AND active = 1').get(cleanCode);

    if (!coupon) {
      return res.status(404).json({ success: false, error: 'Invalid or expired promotional code' });
    }

    const cartSubtotal = parseFloat(subtotal) || 0;
    if (cartSubtotal < coupon.min_spend) {
      return res.status(400).json({
        success: false,
        error: `Coupon "${coupon.code}" requires a minimum spend of $${coupon.min_spend.toFixed(2)}`
      });
    }

    let discountAmount = 0;
    if (coupon.discount_percent) {
      discountAmount = Math.round((cartSubtotal * coupon.discount_percent) / 100 * 100) / 100;
    } else if (coupon.discount_amount) {
      discountAmount = Math.min(coupon.discount_amount, cartSubtotal);
    }

    res.json({
      success: true,
      message: `Coupon "${coupon.code}" applied successfully!`,
      data: {
        code: coupon.code,
        discount_amount: discountAmount,
        description: coupon.description
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
