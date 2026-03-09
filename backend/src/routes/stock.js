const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// POST /stock/in - Stock Entry
router.post('/in', authenticateToken, [
  body('product_id').isInt({ min: 1 }).withMessage('Valid product ID required'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('unit_price').optional().isFloat({ min: 0 }),
  body('supplier').optional().trim().isLength({ max: 200 }),
  body('invoice_number').optional().trim().isLength({ max: 100 }),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { product_id, quantity, unit_price = 0, supplier, invoice_number, notes } = req.body;

    // Verify product exists
    const [products] = await pool.execute(
      'SELECT id, name, quantity FROM products WHERE id = ? AND is_active = TRUE',
      [product_id]
    );

    if (products.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Use stored procedure for atomic operation
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const [entryResult] = await connection.execute(
        `INSERT INTO stock_entries (product_id, quantity, unit_price, supplier, invoice_number, notes, user_id)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [product_id, quantity, unit_price, supplier || null, invoice_number || null, notes || null, req.user.id]
      );

      await connection.execute(
        'UPDATE products SET quantity = quantity + ? WHERE id = ?',
        [quantity, product_id]
      );

      await connection.commit();

      const [entry] = await connection.execute(
        `SELECT se.*, p.name AS product_name, p.sku, u.username
         FROM stock_entries se
         JOIN products p ON se.product_id = p.id
         JOIN users u ON se.user_id = u.id
         WHERE se.id = ?`,
        [entryResult.insertId]
      );

      res.status(201).json({
        success: true,
        message: 'Stock entry recorded successfully',
        data: entry[0],
      });
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Stock entry error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// POST /stock/out - Stock Exit
router.post('/out', authenticateToken, [
  body('product_id').isInt({ min: 1 }).withMessage('Valid product ID required'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('unit_price').optional().isFloat({ min: 0 }),
  body('destination').optional().trim().isLength({ max: 200 }),
  body('reason').optional().isIn(['sale', 'transfer', 'damage', 'expired', 'return', 'other']),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { product_id, quantity, unit_price = 0, destination, reason = 'sale', notes } = req.body;

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // Check stock with lock
      const [products] = await connection.execute(
        'SELECT id, name, quantity FROM products WHERE id = ? AND is_active = TRUE FOR UPDATE',
        [product_id]
      );

      if (products.length === 0) {
        await connection.rollback();
        return res.status(404).json({ success: false, message: 'Product not found' });
      }

      if (products[0].quantity < quantity) {
        await connection.rollback();
        return res.status(400).json({
          success: false,
          message: `Insufficient stock. Available: ${products[0].quantity}, Requested: ${quantity}`,
        });
      }

      const [exitResult] = await connection.execute(
        `INSERT INTO stock_exits (product_id, quantity, unit_price, destination, reason, notes, user_id)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [product_id, quantity, unit_price, destination || null, reason, notes || null, req.user.id]
      );

      await connection.execute(
        'UPDATE products SET quantity = quantity - ? WHERE id = ?',
        [quantity, product_id]
      );

      await connection.commit();

      const [exit] = await connection.execute(
        `SELECT sx.*, p.name AS product_name, p.sku, u.username
         FROM stock_exits sx
         JOIN products p ON sx.product_id = p.id
         JOIN users u ON sx.user_id = u.id
         WHERE sx.id = ?`,
        [exitResult.insertId]
      );

      res.status(201).json({
        success: true,
        message: 'Stock exit recorded successfully',
        data: exit[0],
      });
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Stock exit error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// GET /stock/history - Transaction history
router.get('/history', authenticateToken, async (req, res) => {
  try {
    const {
      type,
      product_id,
      start_date,
      end_date,
      page = 1,
      limit = 20,
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const params = [];
    let whereClause = 'WHERE 1=1';

    if (product_id) {
      whereClause += ' AND t.product_id = ?';
      params.push(parseInt(product_id));
    }

    if (start_date) {
      whereClause += ' AND DATE(t.created_at) >= ?';
      params.push(start_date);
    }

    if (end_date) {
      whereClause += ' AND DATE(t.created_at) <= ?';
      params.push(end_date);
    }

    let query;
    if (type === 'IN') {
      query = `
        SELECT 'IN' as type, se.id, se.product_id, p.name AS product_name, p.sku,
          se.quantity, se.unit_price, se.total_price, se.supplier AS counterpart,
          se.invoice_number AS reference, se.notes, se.user_id, u.username, se.created_at
        FROM stock_entries se
        JOIN products p ON se.product_id = p.id
        JOIN users u ON se.user_id = u.id
        ${whereClause.replace('t.', 'se.')}
        ORDER BY se.created_at DESC
        LIMIT ? OFFSET ?
      `;
    } else if (type === 'OUT') {
      query = `
        SELECT 'OUT' as type, sx.id, sx.product_id, p.name AS product_name, p.sku,
          sx.quantity, sx.unit_price, sx.total_price, sx.destination AS counterpart,
          sx.reason AS reference, sx.notes, sx.user_id, u.username, sx.created_at
        FROM stock_exits sx
        JOIN products p ON sx.product_id = p.id
        JOIN users u ON sx.user_id = u.id
        ${whereClause.replace('t.', 'sx.')}
        ORDER BY sx.created_at DESC
        LIMIT ? OFFSET ?
      `;
    } else {
      query = `
        SELECT * FROM (
          SELECT 'IN' as type, se.id, se.product_id, p.name AS product_name, p.sku,
            se.quantity, se.unit_price, se.total_price, se.supplier AS counterpart,
            se.invoice_number AS reference, se.notes, se.user_id, u.username, se.created_at
          FROM stock_entries se
          JOIN products p ON se.product_id = p.id
          JOIN users u ON se.user_id = u.id
          UNION ALL
          SELECT 'OUT' as type, sx.id, sx.product_id, p.name AS product_name, p.sku,
            sx.quantity, sx.unit_price, sx.total_price, sx.destination AS counterpart,
            sx.reason AS reference, sx.notes, sx.user_id, u.username, sx.created_at
          FROM stock_exits sx
          JOIN products p ON sx.product_id = p.id
          JOIN users u ON sx.user_id = u.id
        ) t
        ${whereClause}
        ORDER BY t.created_at DESC
        LIMIT ? OFFSET ?
      `;
    }

    const [transactions] = await pool.execute(query, [...params, parseInt(limit), offset]);

    res.json({
      success: true,
      data: transactions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
      },
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

module.exports = router;
