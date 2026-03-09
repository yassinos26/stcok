const express = require('express');
const router = express.Router();
const { body, query, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

// Multer config for image upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads/products'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `product_${uuidv4()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) cb(null, true);
    else cb(new Error('Only image files allowed'));
  },
});

// GET /products - List all products
router.get('/', authenticateToken, async (req, res) => {
  try {
    const {
      search,
      category_id,
      stock_status,
      page = 1,
      limit = 20,
      sort = 'name',
      order = 'ASC',
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const allowedSorts = ['name', 'sku', 'quantity', 'sale_price', 'created_at'];
    const sortField = allowedSorts.includes(sort) ? sort : 'name';
    const sortOrder = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    let whereClause = 'WHERE p.is_active = TRUE';
    const params = [];

    if (search) {
      whereClause += ' AND (p.name LIKE ? OR p.sku LIKE ? OR p.barcode LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    if (category_id) {
      whereClause += ' AND p.category_id = ?';
      params.push(parseInt(category_id));
    }

    if (stock_status === 'low') {
      whereClause += ' AND p.quantity <= p.min_quantity AND p.quantity > 0';
    } else if (stock_status === 'out') {
      whereClause += ' AND p.quantity = 0';
    } else if (stock_status === 'normal') {
      whereClause += ' AND p.quantity > p.min_quantity';
    }

    const countQuery = `
      SELECT COUNT(*) as total
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ${whereClause}
    `;

    const dataQuery = `
      SELECT
        p.*,
        c.name AS category_name,
        c.color AS category_color,
        CASE
          WHEN p.quantity <= 0 THEN 'out_of_stock'
          WHEN p.quantity <= p.min_quantity THEN 'low_stock'
          ELSE 'normal'
        END AS stock_status
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ${whereClause}
      ORDER BY p.${sortField} ${sortOrder}
      LIMIT ? OFFSET ?
    `;

    const [countResult] = await pool.execute(countQuery, params);
    const [products] = await pool.execute(dataQuery, [...params, parseInt(limit), offset]);

    res.json({
      success: true,
      data: products,
      pagination: {
        total: countResult[0].total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(countResult[0].total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// GET /products/:id - Get single product
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const [products] = await pool.execute(
      `SELECT p.*, c.name AS category_name, c.color AS category_color,
        CASE
          WHEN p.quantity <= 0 THEN 'out_of_stock'
          WHEN p.quantity <= p.min_quantity THEN 'low_stock'
          ELSE 'normal'
        END AS stock_status
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = ? AND p.is_active = TRUE`,
      [req.params.id]
    );

    if (products.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Get recent transactions
    const [entries] = await pool.execute(
      `SELECT 'IN' as type, quantity, supplier as counterpart, created_at
       FROM stock_entries WHERE product_id = ? ORDER BY created_at DESC LIMIT 5`,
      [req.params.id]
    );

    const [exits] = await pool.execute(
      `SELECT 'OUT' as type, quantity, destination as counterpart, created_at
       FROM stock_exits WHERE product_id = ? ORDER BY created_at DESC LIMIT 5`,
      [req.params.id]
    );

    res.json({
      success: true,
      data: {
        ...products[0],
        recent_transactions: [...entries, ...exits]
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
          .slice(0, 10),
      },
    });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// GET /products/scan/:code - Find by barcode or QR
router.get('/scan/:code', authenticateToken, async (req, res) => {
  try {
    const { code } = req.params;

    const [products] = await pool.execute(
      `SELECT p.*, c.name AS category_name, c.color AS category_color
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE (p.barcode = ? OR p.sku = ? OR p.qr_code = ?) AND p.is_active = TRUE`,
      [code, code, code]
    );

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
        code,
      });
    }

    res.json({ success: true, data: products[0] });
  } catch (error) {
    console.error('Scan product error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// POST /products - Create product
router.post('/', authenticateToken, [
  body('name').trim().notEmpty().withMessage('Product name required'),
  body('purchase_price').optional().isFloat({ min: 0 }),
  body('sale_price').optional().isFloat({ min: 0 }),
  body('quantity').optional().isInt({ min: 0 }),
  body('min_quantity').optional().isInt({ min: 0 }),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const {
      name, sku, barcode, qr_code, description, category_id,
      purchase_price = 0, sale_price = 0, quantity = 0,
      min_quantity = 5, max_quantity = 1000, unit = 'pcs', location,
    } = req.body;

    const [result] = await pool.execute(
      `INSERT INTO products (name, sku, barcode, qr_code, description, category_id,
        purchase_price, sale_price, quantity, min_quantity, max_quantity, unit, location, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, sku || null, barcode || null, qr_code || null, description || null,
       category_id || null, purchase_price, sale_price, quantity, min_quantity,
       max_quantity, unit, location || null, req.user.id]
    );

    const [newProduct] = await pool.execute(
      'SELECT p.*, c.name AS category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?',
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: newProduct[0],
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'SKU or barcode already exists' });
    }
    console.error('Create product error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// PUT /products/:id - Update product
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const {
      name, sku, barcode, qr_code, description, category_id,
      purchase_price, sale_price, min_quantity, max_quantity, unit, location,
    } = req.body;

    const [existing] = await pool.execute(
      'SELECT id FROM products WHERE id = ? AND is_active = TRUE',
      [req.params.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await pool.execute(
      `UPDATE products SET
        name = COALESCE(?, name),
        sku = COALESCE(?, sku),
        barcode = COALESCE(?, barcode),
        qr_code = COALESCE(?, qr_code),
        description = COALESCE(?, description),
        category_id = COALESCE(?, category_id),
        purchase_price = COALESCE(?, purchase_price),
        sale_price = COALESCE(?, sale_price),
        min_quantity = COALESCE(?, min_quantity),
        max_quantity = COALESCE(?, max_quantity),
        unit = COALESCE(?, unit),
        location = COALESCE(?, location)
      WHERE id = ?`,
      [name, sku, barcode, qr_code, description, category_id,
       purchase_price, sale_price, min_quantity, max_quantity, unit, location,
       req.params.id]
    );

    const [updated] = await pool.execute(
      'SELECT p.*, c.name AS category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?',
      [req.params.id]
    );

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: updated[0],
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'SKU or barcode already exists' });
    }
    console.error('Update product error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// DELETE /products/:id - Soft delete
router.delete('/:id', authenticateToken, requireRole('admin', 'manager'), async (req, res) => {
  try {
    const [existing] = await pool.execute(
      'SELECT id FROM products WHERE id = ? AND is_active = TRUE',
      [req.params.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await pool.execute(
      'UPDATE products SET is_active = FALSE WHERE id = ?',
      [req.params.id]
    );

    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// POST /products/:id/image - Upload product image
router.post('/:id/image', authenticateToken, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image provided' });
    }

    const imageUrl = `/uploads/products/${req.file.filename}`;
    await pool.execute(
      'UPDATE products SET image_url = ? WHERE id = ?',
      [imageUrl, req.params.id]
    );

    res.json({
      success: true,
      message: 'Image uploaded successfully',
      data: { image_url: imageUrl },
    });
  } catch (error) {
    console.error('Upload image error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

module.exports = router;
