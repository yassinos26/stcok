const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// GET /dashboard - Dashboard summary
router.get('/', authenticateToken, async (req, res) => {
  try {
    // Summary stats
    const [summary] = await pool.execute(`
      SELECT
        (SELECT COUNT(*) FROM products WHERE is_active = TRUE) AS total_products,
        (SELECT COUNT(*) FROM products WHERE quantity <= min_quantity AND is_active = TRUE) AS low_stock_count,
        (SELECT COUNT(*) FROM products WHERE quantity = 0 AND is_active = TRUE) AS out_of_stock_count,
        (SELECT COALESCE(SUM(quantity * purchase_price), 0) FROM products WHERE is_active = TRUE) AS total_stock_value,
        (SELECT COALESCE(SUM(quantity * sale_price), 0) FROM products WHERE is_active = TRUE) AS total_sale_value
    `);

    // Today's activity
    const [todayActivity] = await pool.execute(`
      SELECT
        (SELECT COUNT(*) FROM stock_entries WHERE DATE(created_at) = CURDATE()) AS entries_today,
        (SELECT COALESCE(SUM(quantity), 0) FROM stock_entries WHERE DATE(created_at) = CURDATE()) AS qty_in_today,
        (SELECT COUNT(*) FROM stock_exits WHERE DATE(created_at) = CURDATE()) AS exits_today,
        (SELECT COALESCE(SUM(quantity), 0) FROM stock_exits WHERE DATE(created_at) = CURDATE()) AS qty_out_today
    `);

    // Low stock products
    const [lowStockProducts] = await pool.execute(`
      SELECT p.id, p.name, p.sku, p.quantity, p.min_quantity, c.name AS category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.quantity <= p.min_quantity AND p.is_active = TRUE
      ORDER BY p.quantity ASC
      LIMIT 10
    `);

    // Recent transactions (last 10)
    const [recentTransactions] = await pool.execute(`
      SELECT * FROM (
        SELECT 'IN' as type, se.id, p.name AS product_name, p.sku,
          se.quantity, se.supplier AS counterpart, u.username, se.created_at
        FROM stock_entries se
        JOIN products p ON se.product_id = p.id
        JOIN users u ON se.user_id = u.id
        UNION ALL
        SELECT 'OUT' as type, sx.id, p.name AS product_name, p.sku,
          sx.quantity, sx.destination AS counterpart, u.username, sx.created_at
        FROM stock_exits sx
        JOIN products p ON sx.product_id = p.id
        JOIN users u ON sx.user_id = u.id
      ) t
      ORDER BY t.created_at DESC
      LIMIT 10
    `);

    // Monthly stock movement (last 6 months)
    const [monthlyMovement] = await pool.execute(`
      SELECT
        DATE_FORMAT(month_date, '%Y-%m') AS month,
        DATE_FORMAT(month_date, '%b %Y') AS month_label,
        COALESCE(entries, 0) AS stock_in,
        COALESCE(exits, 0) AS stock_out
      FROM (
        SELECT DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL n MONTH), '%Y-%m-01') AS month_date
        FROM (SELECT 0 n UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5) months
      ) months_list
      LEFT JOIN (
        SELECT DATE_FORMAT(created_at, '%Y-%m') AS m, SUM(quantity) AS entries
        FROM stock_entries
        WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
        GROUP BY m
      ) e ON DATE_FORMAT(month_date, '%Y-%m') = e.m
      LEFT JOIN (
        SELECT DATE_FORMAT(created_at, '%Y-%m') AS m, SUM(quantity) AS exits
        FROM stock_exits
        WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
        GROUP BY m
      ) x ON DATE_FORMAT(month_date, '%Y-%m') = x.m
      ORDER BY month_date ASC
    `);

    // Category distribution
    const [categoryDistribution] = await pool.execute(`
      SELECT
        c.name AS category,
        c.color,
        COUNT(p.id) AS product_count,
        COALESCE(SUM(p.quantity), 0) AS total_quantity,
        COALESCE(SUM(p.quantity * p.purchase_price), 0) AS total_value
      FROM categories c
      LEFT JOIN products p ON c.id = p.category_id AND p.is_active = TRUE
      GROUP BY c.id, c.name, c.color
      HAVING product_count > 0
      ORDER BY total_value DESC
    `);

    res.json({
      success: true,
      data: {
        summary: { ...summary[0], ...todayActivity[0] },
        low_stock_products: lowStockProducts,
        recent_transactions: recentTransactions,
        monthly_movement: monthlyMovement,
        category_distribution: categoryDistribution,
      },
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

module.exports = router;
