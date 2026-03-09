const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');

// GET /categories
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [categories] = await pool.execute(`
      SELECT c.*, COUNT(p.id) AS product_count
      FROM categories c
      LEFT JOIN products p ON c.id = p.category_id AND p.is_active = TRUE
      GROUP BY c.id
      ORDER BY c.name
    `);
    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// POST /categories
router.post('/', authenticateToken, requireRole('admin', 'manager'), async (req, res) => {
  try {
    const { name, description, color, icon } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Name required' });

    const [result] = await pool.execute(
      'INSERT INTO categories (name, description, color, icon) VALUES (?, ?, ?, ?)',
      [name, description || null, color || '#3B82F6', icon || 'box']
    );

    const [category] = await pool.execute('SELECT * FROM categories WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, data: category[0] });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Category already exists' });
    }
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// PUT /categories/:id
router.put('/:id', authenticateToken, requireRole('admin', 'manager'), async (req, res) => {
  try {
    const { name, description, color, icon } = req.body;
    await pool.execute(
      'UPDATE categories SET name = COALESCE(?, name), description = COALESCE(?, description), color = COALESCE(?, color), icon = COALESCE(?, icon) WHERE id = ?',
      [name, description, color, icon, req.params.id]
    );
    const [category] = await pool.execute('SELECT * FROM categories WHERE id = ?', [req.params.id]);
    res.json({ success: true, data: category[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// DELETE /categories/:id
router.delete('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    await pool.execute('DELETE FROM categories WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Category deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

module.exports = router;
