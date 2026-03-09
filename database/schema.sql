-- ============================================
-- WAREHOUSE INVENTORY MANAGEMENT SYSTEM
-- MySQL Database Schema
-- ============================================

CREATE DATABASE IF NOT EXISTS warehouse_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE warehouse_db;

-- ============================================
-- CATEGORIES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    color VARCHAR(7) DEFAULT '#3B82F6',
    icon VARCHAR(50) DEFAULT 'box',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_name (name)
) ENGINE=InnoDB;

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'manager', 'operator') DEFAULT 'operator',
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    phone VARCHAR(20),
    avatar_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB;

-- ============================================
-- PRODUCTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    sku VARCHAR(100) UNIQUE,
    barcode VARCHAR(100) UNIQUE,
    qr_code VARCHAR(500),
    description TEXT,
    category_id INT,
    purchase_price DECIMAL(10, 2) DEFAULT 0.00,
    sale_price DECIMAL(10, 2) DEFAULT 0.00,
    quantity INT DEFAULT 0,
    min_quantity INT DEFAULT 5,
    max_quantity INT DEFAULT 1000,
    unit VARCHAR(20) DEFAULT 'pcs',
    location VARCHAR(100),
    image_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_name (name),
    INDEX idx_sku (sku),
    INDEX idx_barcode (barcode),
    INDEX idx_category (category_id),
    INDEX idx_quantity (quantity),
    FULLTEXT INDEX ft_search (name, sku, description)
) ENGINE=InnoDB;

-- ============================================
-- STOCK ENTRIES TABLE (IN)
-- ============================================
CREATE TABLE IF NOT EXISTS stock_entries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) DEFAULT 0.00,
    total_price DECIMAL(10, 2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
    supplier VARCHAR(200),
    invoice_number VARCHAR(100),
    notes TEXT,
    user_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_product (product_id),
    INDEX idx_user (user_id),
    INDEX idx_created_at (created_at),
    INDEX idx_invoice (invoice_number)
) ENGINE=InnoDB;

-- ============================================
-- STOCK EXITS TABLE (OUT)
-- ============================================
CREATE TABLE IF NOT EXISTS stock_exits (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) DEFAULT 0.00,
    total_price DECIMAL(10, 2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
    destination VARCHAR(200),
    reason ENUM('sale', 'transfer', 'damage', 'expired', 'return', 'other') DEFAULT 'sale',
    notes TEXT,
    user_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_product (product_id),
    INDEX idx_user (user_id),
    INDEX idx_created_at (created_at),
    INDEX idx_reason (reason)
) ENGINE=InnoDB;

-- ============================================
-- NOTIFICATIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('low_stock', 'stock_in', 'stock_out', 'system', 'alert') DEFAULT 'system',
    is_read BOOLEAN DEFAULT FALSE,
    product_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL,
    INDEX idx_user (user_id),
    INDEX idx_is_read (is_read),
    INDEX idx_type (type)
) ENGINE=InnoDB;

-- ============================================
-- AUDIT LOG TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action VARCHAR(100) NOT NULL,
    table_name VARCHAR(50),
    record_id INT,
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user (user_id),
    INDEX idx_action (action),
    INDEX idx_table (table_name),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB;

-- ============================================
-- SEED DATA
-- ============================================

-- Default Categories
INSERT INTO categories (name, description, color, icon) VALUES
('Electronics', 'Electronic components and devices', '#3B82F6', 'cpu'),
('Mechanical', 'Mechanical parts and tools', '#EF4444', 'settings'),
('Raw Materials', 'Raw materials for production', '#10B981', 'package'),
('Safety Equipment', 'Personal protective equipment', '#F59E0B', 'shield'),
('Office Supplies', 'Office and administrative supplies', '#8B5CF6', 'briefcase'),
('Chemicals', 'Industrial chemicals and solvents', '#EC4899', 'flask'),
('Packaging', 'Packaging materials', '#6B7280', 'box'),
('Tools', 'Hand tools and power tools', '#F97316', 'tool');

-- Default Admin User (password: Admin@123)
INSERT INTO users (username, email, password_hash, role, first_name, last_name) VALUES
('admin', 'admin@warehouse.com', '$2b$10$rQZ9uAVn8.7Hy5K3mN2xOeKvL1pM4sT6wX8yZ0aB3cD5eF7gH9iJ', 'admin', 'System', 'Administrator');

-- Sample Products
INSERT INTO products (name, sku, barcode, category_id, purchase_price, sale_price, quantity, min_quantity, location, created_by) VALUES
('Industrial Bolt M10', 'BOLT-M10-001', '1234567890123', 2, 0.50, 1.20, 500, 50, 'A-01-01', 1),
('Safety Helmet', 'HELM-001', '1234567890124', 4, 15.00, 35.00, 25, 10, 'B-02-01', 1),
('Electric Motor 5HP', 'MOTOR-5HP-001', '1234567890125', 1, 250.00, 450.00, 8, 3, 'C-01-01', 1),
('Steel Pipe 2inch', 'PIPE-2IN-001', '1234567890126', 3, 12.00, 25.00, 150, 20, 'A-03-01', 1),
('Work Gloves L', 'GLOVE-L-001', '1234567890127', 4, 3.00, 8.00, 3, 15, 'B-01-01', 1),
('Hydraulic Oil 20L', 'OIL-HYD-001', '1234567890128', 6, 45.00, 85.00, 30, 10, 'D-01-01', 1),
('Cardboard Box 50x40', 'BOX-5040-001', '1234567890129', 7, 1.50, 3.50, 200, 50, 'E-01-01', 1),
('Digital Multimeter', 'MULT-DIG-001', '1234567890130', 1, 35.00, 75.00, 12, 5, 'C-02-01', 1);

-- ============================================
-- VIEWS
-- ============================================

-- Dashboard Summary View
CREATE OR REPLACE VIEW v_dashboard_summary AS
SELECT
    (SELECT COUNT(*) FROM products WHERE is_active = TRUE) AS total_products,
    (SELECT COUNT(*) FROM products WHERE quantity <= min_quantity AND is_active = TRUE) AS low_stock_count,
    (SELECT COALESCE(SUM(quantity * purchase_price), 0) FROM products WHERE is_active = TRUE) AS total_stock_value,
    (SELECT COUNT(*) FROM stock_entries WHERE DATE(created_at) = CURDATE()) AS entries_today,
    (SELECT COUNT(*) FROM stock_exits WHERE DATE(created_at) = CURDATE()) AS exits_today;

-- Product with Category View
CREATE OR REPLACE VIEW v_products_full AS
SELECT
    p.*,
    c.name AS category_name,
    c.color AS category_color,
    c.icon AS category_icon,
    CASE
        WHEN p.quantity <= 0 THEN 'out_of_stock'
        WHEN p.quantity <= p.min_quantity THEN 'low_stock'
        WHEN p.quantity >= p.max_quantity THEN 'overstock'
        ELSE 'normal'
    END AS stock_status
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
WHERE p.is_active = TRUE;

-- Transaction History View
CREATE OR REPLACE VIEW v_transactions AS
SELECT
    'IN' AS type,
    se.id,
    se.product_id,
    p.name AS product_name,
    p.sku,
    se.quantity,
    se.unit_price,
    se.total_price,
    se.supplier AS counterpart,
    se.invoice_number AS reference,
    se.notes,
    se.user_id,
    u.username,
    se.created_at
FROM stock_entries se
JOIN products p ON se.product_id = p.id
JOIN users u ON se.user_id = u.id
UNION ALL
SELECT
    'OUT' AS type,
    sx.id,
    sx.product_id,
    p.name AS product_name,
    p.sku,
    sx.quantity,
    sx.unit_price,
    sx.total_price,
    sx.destination AS counterpart,
    sx.reason AS reference,
    sx.notes,
    sx.user_id,
    u.username,
    sx.created_at
FROM stock_exits sx
JOIN products p ON sx.product_id = p.id
JOIN users u ON sx.user_id = u.id
ORDER BY created_at DESC;

-- ============================================
-- STORED PROCEDURES
-- ============================================

DELIMITER //

-- Stock Entry Procedure
CREATE PROCEDURE sp_stock_entry(
    IN p_product_id INT,
    IN p_quantity INT,
    IN p_unit_price DECIMAL(10,2),
    IN p_supplier VARCHAR(200),
    IN p_invoice_number VARCHAR(100),
    IN p_notes TEXT,
    IN p_user_id INT
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    -- Insert stock entry record
    INSERT INTO stock_entries (product_id, quantity, unit_price, supplier, invoice_number, notes, user_id)
    VALUES (p_product_id, p_quantity, p_unit_price, p_supplier, p_invoice_number, p_notes, p_user_id);

    -- Update product quantity
    UPDATE products SET quantity = quantity + p_quantity WHERE id = p_product_id;

    COMMIT;
END //

-- Stock Exit Procedure
CREATE PROCEDURE sp_stock_exit(
    IN p_product_id INT,
    IN p_quantity INT,
    IN p_unit_price DECIMAL(10,2),
    IN p_destination VARCHAR(200),
    IN p_reason VARCHAR(20),
    IN p_notes TEXT,
    IN p_user_id INT
)
BEGIN
    DECLARE current_qty INT;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    -- Check current quantity
    SELECT quantity INTO current_qty FROM products WHERE id = p_product_id FOR UPDATE;

    IF current_qty < p_quantity THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Insufficient stock quantity';
    END IF;

    -- Insert stock exit record
    INSERT INTO stock_exits (product_id, quantity, unit_price, destination, reason, notes, user_id)
    VALUES (p_product_id, p_quantity, p_unit_price, p_destination, p_reason, p_notes, p_user_id);

    -- Update product quantity
    UPDATE products SET quantity = quantity - p_quantity WHERE id = p_product_id;

    COMMIT;
END //

DELIMITER ;

-- ============================================
-- TRIGGERS
-- ============================================

DELIMITER //

-- Low Stock Notification Trigger
CREATE TRIGGER tr_low_stock_check
AFTER UPDATE ON products
FOR EACH ROW
BEGIN
    IF NEW.quantity <= NEW.min_quantity AND OLD.quantity > OLD.min_quantity THEN
        INSERT INTO notifications (title, message, type, product_id)
        VALUES (
            CONCAT('Low Stock Alert: ', NEW.name),
            CONCAT('Product "', NEW.name, '" (SKU: ', COALESCE(NEW.sku, 'N/A'), ') has reached low stock level. Current quantity: ', NEW.quantity),
            'low_stock',
            NEW.id
        );
    END IF;
END //

DELIMITER ;
