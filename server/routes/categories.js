import express from 'express';
import db from '../db.js';

const router = express.Router();

// GET all categories with live product count
router.get('/', (req, res) => {
  try {
    const categories = db.prepare(`
      SELECT c.*, COUNT(p.id) as product_count
      FROM categories c
      LEFT JOIN products p ON c.id = p.category_id
      GROUP BY c.id
      ORDER BY c.name ASC
    `).all();

    res.json({ success: true, data: categories });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST new category (Retailer)
router.post('/', (req, res) => {
  try {
    const { name, slug, description, icon, image } = req.body;
    if (!name || !slug) {
      return res.status(400).json({ success: false, error: 'Name and slug are required' });
    }

    const id = `cat-${slug.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
    
    db.prepare(`
      INSERT INTO categories (id, name, slug, description, icon, image)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, name, slug, description || '', icon || 'Package', image || '');

    // Log activity
    db.prepare(`
      INSERT INTO activity_logs (id, event_type, actor, description, metadata)
      VALUES (?, ?, ?, ?, ?)
    `).run(`act-${Date.now()}`, 'CATEGORY_CREATED', 'Retailer Admin', `Created new category ${name}`, JSON.stringify({ id, name }));

    res.status(201).json({ success: true, data: { id, name, slug, description, icon, image } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
