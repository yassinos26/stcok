const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const PDFDocument = require('pdfkit');

// GET /reports - General reports
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { type = 'daily', start_date, end_date, product_id } = req.query;

    let dateFilter = '';
    const params = [];

    if (start_date && end_date) {
      dateFilter = 'AND DATE(created_at) BETWEEN ? AND ?';
      params.push(start_date, end_date);
    } else if (type === 'daily') {
      dateFilter = 'AND DATE(created_at) = CURDATE()';
    } else if (type === 'monthly') {
      dateFilter = 'AND YEAR(created_at) = YEAR(CURDATE()) AND MONTH(created_at) = MONTH(CURDATE())';
    }

    // Stock entries summary
    const [entriesSummary] = await pool.execute(`
      SELECT
        COUNT(*) AS total_entries,
        COALESCE(SUM(quantity), 0) AS total_qty_in,
        COALESCE(SUM(total_price), 0) AS total_value_in
      FROM stock_entries
      WHERE 1=1 ${dateFilter}
    `, params);

    // Stock exits summary
    const [exitsSummary] = await pool.execute(`
      SELECT
        COUNT(*) AS total_exits,
        COALESCE(SUM(quantity), 0) AS total_qty_out,
        COALESCE(SUM(total_price), 0) AS total_value_out
      FROM stock_exits
      WHERE 1=1 ${dateFilter}
    `, params);

    // Top products by movement
    const [topProducts] = await pool.execute(`
      SELECT
        p.id, p.name, p.sku,
        COALESCE(e.qty_in, 0) AS qty_in,
        COALESCE(x.qty_out, 0) AS qty_out,
        p.quantity AS current_stock
      FROM products p
      LEFT JOIN (
        SELECT product_id, SUM(quantity) AS qty_in
        FROM stock_entries WHERE 1=1 ${dateFilter}
        GROUP BY product_id
      ) e ON p.id = e.product_id
      LEFT JOIN (
        SELECT product_id, SUM(quantity) AS qty_out
        FROM stock_exits WHERE 1=1 ${dateFilter}
        GROUP BY product_id
      ) x ON p.id = x.product_id
      WHERE p.is_active = TRUE AND (e.qty_in > 0 OR x.qty_out > 0)
      ORDER BY (COALESCE(e.qty_in, 0) + COALESCE(x.qty_out, 0)) DESC
      LIMIT 10
    `, [...params, ...params]);

    // Low stock report
    const [lowStockReport] = await pool.execute(`
      SELECT
        p.id, p.name, p.sku, p.barcode,
        p.quantity, p.min_quantity,
        c.name AS category_name,
        p.location,
        (p.min_quantity - p.quantity) AS shortage
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.quantity <= p.min_quantity AND p.is_active = TRUE
      ORDER BY p.quantity ASC
    `);

    // Daily movement for chart (last 30 days)
    const [dailyMovement] = await pool.execute(`
      SELECT
        dates.date,
        COALESCE(e.qty_in, 0) AS qty_in,
        COALESCE(x.qty_out, 0) AS qty_out
      FROM (
        SELECT DATE_SUB(CURDATE(), INTERVAL n DAY) AS date
        FROM (
          SELECT a.N + b.N * 10 AS n
          FROM (SELECT 0 N UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4
                UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) a,
               (SELECT 0 N UNION SELECT 1 UNION SELECT 2) b
          WHERE a.N + b.N * 10 < 30
        ) nums
      ) dates
      LEFT JOIN (
        SELECT DATE(created_at) AS d, SUM(quantity) AS qty_in
        FROM stock_entries
        WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        GROUP BY d
      ) e ON dates.date = e.d
      LEFT JOIN (
        SELECT DATE(created_at) AS d, SUM(quantity) AS qty_out
        FROM stock_exits
        WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        GROUP BY d
      ) x ON dates.date = x.d
      ORDER BY dates.date ASC
    `);

    res.json({
      success: true,
      data: {
        period: type,
        entries_summary: entriesSummary[0],
        exits_summary: exitsSummary[0],
        top_products: topProducts,
        low_stock_report: lowStockReport,
        daily_movement: dailyMovement,
      },
    });
  } catch (error) {
    console.error('Reports error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// GET /reports/export/csv - Export CSV
router.get('/export/csv', authenticateToken, async (req, res) => {
  try {
    const { type = 'transactions', start_date, end_date } = req.query;

    let data = [];
    let headers = [];
    let filename = '';

    if (type === 'transactions') {
      filename = 'transactions_report.csv';
      headers = ['Type', 'Product', 'SKU', 'Quantity', 'Unit Price', 'Total', 'Counterpart', 'Reference', 'User', 'Date'];

      const dateFilter = start_date && end_date
        ? `AND DATE(created_at) BETWEEN '${start_date}' AND '${end_date}'`
        : '';

      const [transactions] = await pool.execute(`
        SELECT * FROM (
          SELECT 'IN' as type, p.name, p.sku, se.quantity, se.unit_price, se.total_price,
            se.supplier, se.invoice_number, u.username, se.created_at
          FROM stock_entries se
          JOIN products p ON se.product_id = p.id
          JOIN users u ON se.user_id = u.id
          WHERE 1=1 ${dateFilter}
          UNION ALL
          SELECT 'OUT' as type, p.name, p.sku, sx.quantity, sx.unit_price, sx.total_price,
            sx.destination, sx.reason, u.username, sx.created_at
          FROM stock_exits sx
          JOIN products p ON sx.product_id = p.id
          JOIN users u ON sx.user_id = u.id
          WHERE 1=1 ${dateFilter}
        ) t ORDER BY created_at DESC
      `);

      data = transactions.map(t => [
        t.type, t.name, t.sku, t.quantity, t.unit_price, t.total_price,
        t.supplier || t.destination, t.invoice_number || t.reason, t.username,
        new Date(t.created_at).toISOString(),
      ]);
    } else if (type === 'inventory') {
      filename = 'inventory_report.csv';
      headers = ['Name', 'SKU', 'Barcode', 'Category', 'Quantity', 'Min Qty', 'Purchase Price', 'Sale Price', 'Location', 'Status'];

      const [products] = await pool.execute(`
        SELECT p.name, p.sku, p.barcode, c.name AS category, p.quantity, p.min_quantity,
          p.purchase_price, p.sale_price, p.location,
          CASE WHEN p.quantity = 0 THEN 'Out of Stock'
               WHEN p.quantity <= p.min_quantity THEN 'Low Stock'
               ELSE 'Normal' END AS status
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.is_active = TRUE
        ORDER BY p.name
      `);

      data = products.map(p => [
        p.name, p.sku, p.barcode, p.category, p.quantity, p.min_quantity,
        p.purchase_price, p.sale_price, p.location, p.status,
      ]);
    }

    const csvContent = [
      headers.join(','),
      ...data.map(row => row.map(cell => `"${cell || ''}"`).join(',')),
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csvContent);
  } catch (error) {
    console.error('CSV export error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// GET /reports/export/pdf - Export PDF
router.get('/export/pdf', authenticateToken, async (req, res) => {
  try {
    const { type = 'inventory' } = req.query;

    const doc = new PDFDocument({ margin: 50 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${type}_report.pdf"`);
    doc.pipe(res);

    // Header
    doc.fontSize(20).font('Helvetica-Bold').text('WAREHOUSE INVENTORY REPORT', { align: 'center' });
    doc.fontSize(12).font('Helvetica').text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
    doc.moveDown(2);

    if (type === 'inventory') {
      const [products] = await pool.execute(`
        SELECT p.name, p.sku, p.quantity, p.min_quantity, p.purchase_price, p.sale_price,
          c.name AS category,
          CASE WHEN p.quantity = 0 THEN 'Out of Stock'
               WHEN p.quantity <= p.min_quantity THEN 'Low Stock'
               ELSE 'Normal' END AS status
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.is_active = TRUE
        ORDER BY p.name
      `);

      doc.fontSize(16).font('Helvetica-Bold').text('Inventory Report');
      doc.moveDown();

      // Table header
      const tableTop = doc.y;
      const col = [50, 150, 250, 320, 390, 460];
      doc.fontSize(10).font('Helvetica-Bold');
      doc.text('Product', col[0], tableTop);
      doc.text('SKU', col[1], tableTop);
      doc.text('Category', col[2], tableTop);
      doc.text('Qty', col[3], tableTop);
      doc.text('Price', col[4], tableTop);
      doc.text('Status', col[5], tableTop);
      doc.moveDown();

      doc.font('Helvetica').fontSize(9);
      products.forEach((p, i) => {
        if (doc.y > 700) {
          doc.addPage();
        }
        const y = doc.y;
        doc.text(p.name.substring(0, 20), col[0], y);
        doc.text(p.sku || '-', col[1], y);
        doc.text((p.category || '-').substring(0, 15), col[2], y);
        doc.text(String(p.quantity), col[3], y);
        doc.text(`$${p.sale_price}`, col[4], y);
        doc.text(p.status, col[5], y);
        doc.moveDown(0.5);
      });
    }

    doc.end();
  } catch (error) {
    console.error('PDF export error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// GET /reports/categories - Category stats
router.get('/categories', authenticateToken, async (req, res) => {
  try {
    const [categories] = await pool.execute(`
      SELECT c.*, COUNT(p.id) AS product_count,
        COALESCE(SUM(p.quantity), 0) AS total_quantity,
        COALESCE(SUM(p.quantity * p.purchase_price), 0) AS total_value
      FROM categories c
      LEFT JOIN products p ON c.id = p.category_id AND p.is_active = TRUE
      GROUP BY c.id
      ORDER BY total_value DESC
    `);

    res.json({ success: true, data: categories });
  } catch (error) {
    console.error('Categories report error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

module.exports = router;
