# 📦 StockElabed - Warehouse Inventory Management System

A complete mobile inventory management application for small industrial warehouses, built with React Native (Expo), Node.js/Express backend, and MySQL database.

## 🚀 Live Preview

The web preview is available at the project URL and shows a fully interactive mobile app simulation.

**Demo Credentials:**
- Username: `admin`
- Password: `Admin@123`

---

## 📱 Features

### Authentication
- JWT-based login system
- Protected routes
- Role-based access (Admin, Manager, Operator)
- Secure password hashing with bcrypt

### Dashboard
- Total products count
- Low stock alerts
- Stock value overview
- Monthly movement charts (Line/Bar)
- Category distribution (Donut chart)
- Recent transactions feed
- Quick action buttons

### Product Management
- Full CRUD operations
- Search by name, SKU, barcode
- Filter by category and stock status
- Product image upload
- Location tracking
- Min/Max stock levels

### QR Code & Barcode Scanner
- Camera-based scanning
- Supports: QR, EAN-13, EAN-8, Code128, Code39, UPC-A/E, PDF417
- Auto-lookup on scan
- Create product if not found

### Stock Entry (IN)
- Record incoming inventory
- Supplier and invoice tracking
- Automatic quantity update
- Total value calculation

### Stock Exit (OUT)
- Record outgoing inventory
- Multiple exit reasons (sale, transfer, damage, expired, return)
- Negative stock prevention
- Destination tracking

### Transaction History
- Complete audit trail
- Filter by type (IN/OUT)
- Search by product
- Pagination

### Reports & Analytics
- Daily/Monthly/Yearly reports
- Stock movement charts
- Top products by movement
- Low stock report
- Export to CSV and PDF

### Profile
- User profile management
- Password change
- Push notification settings
- Role display

---

## 🏗️ Project Structure

```
stockelabed/
├── mobile-app/              # React Native Expo App
│   ├── app/
│   │   ├── _layout.tsx      # Root layout
│   │   ├── index.tsx        # Entry point
│   │   ├── scanner.tsx      # QR/Barcode scanner
│   │   ├── (auth)/
│   │   │   └── login.tsx    # Login screen
│   │   ├── (tabs)/
│   │   │   ├── index.tsx    # Dashboard
│   │   │   ├── products.tsx # Products list
│   │   │   ├── history.tsx  # Transaction history
│   │   │   ├── reports.tsx  # Reports & analytics
│   │   │   └── profile.tsx  # User profile
│   │   ├── product/
│   │   │   ├── [id].tsx     # Product details
│   │   │   ├── add.tsx      # Add product
│   │   │   └── edit.tsx     # Edit product
│   │   └── stock/
│   │       ├── entry.tsx    # Stock IN
│   │       └── exit.tsx     # Stock OUT
│   └── src/
│       ├── constants/theme.ts
│       ├── services/api.ts
│       └── store/authStore.ts
│
├── backend/                 # Node.js Express API
│   ├── src/
│   │   ├── server.js        # Main server
│   │   ├── config/
│   │   │   └── database.js  # MySQL connection
│   │   ├── middleware/
│   │   │   └── auth.js      # JWT middleware
│   │   └── routes/
│   │       ├── auth.js      # Authentication
│   │       ├── products.js  # Products CRUD
│   │       ├── stock.js     # Stock IN/OUT
│   │       ├── dashboard.js # Dashboard data
│   │       ├── reports.js   # Reports & export
│   │       └── categories.js
│   └── package.json
│
└── database/
    └── schema.sql           # Full MySQL schema
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile App | React Native + Expo SDK 51 |
| Navigation | Expo Router (file-based) |
| State Management | Zustand |
| HTTP Client | Axios |
| Charts | react-native-chart-kit |
| Scanner | expo-camera + CameraView |
| Backend | Node.js + Express |
| Database | MySQL 8.0 |
| Authentication | JWT (jsonwebtoken) |
| Password Hashing | bcryptjs |
| File Upload | Multer |
| PDF Generation | PDFKit |

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js 18+
- MySQL 8.0+
- Expo CLI (`npm install -g expo-cli`)
- Android Studio or Xcode (for emulator)

### 1. Database Setup

```bash
# Login to MySQL
mysql -u root -p

# Run the schema
mysql -u root -p < database/schema.sql
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your database credentials
nano .env

# Start the server
npm run dev
```

**Backend `.env` configuration:**
```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=warehouse_db
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d
```

### 3. Mobile App Setup

```bash
cd mobile-app

# Install dependencies
npm install

# Update API URL in src/services/api.ts
# Change BASE_URL to your backend IP:
# const BASE_URL = 'http://YOUR_IP:5000/api';

# Start Expo
npx expo start
```

**Find your IP address:**
```bash
# Linux/Mac
ifconfig | grep "inet "

# Windows
ipconfig
```

### 4. Run on Device/Emulator

```bash
# Android
npx expo start --android

# iOS
npx expo start --ios

# Scan QR code with Expo Go app
npx expo start
```

---

## 🔌 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | Login with username/password |
| POST | `/auth/register` | Register new user |
| GET | `/auth/me` | Get current user |
| PUT | `/auth/profile` | Update profile |
| PUT | `/auth/change-password` | Change password |

**Login Request:**
```json
{
  "username": "admin",
  "password": "Admin@123"
}
```

**Login Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": 1,
      "username": "admin",
      "email": "admin@warehouse.com",
      "role": "admin"
    }
  }
}
```

### Products

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/products` | List products (with pagination, search, filter) |
| GET | `/products/:id` | Get product details |
| GET | `/products/scan/:code` | Find by barcode/QR |
| POST | `/products` | Create product |
| PUT | `/products/:id` | Update product |
| DELETE | `/products/:id` | Delete product (soft) |
| POST | `/products/:id/image` | Upload product image |

**Query Parameters for GET /products:**
```
?search=bolt&category_id=2&stock_status=low&page=1&limit=20&sort=name&order=ASC
```

### Stock

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/stock/in` | Record stock entry |
| POST | `/stock/out` | Record stock exit |
| GET | `/stock/history` | Transaction history |

**Stock IN Request:**
```json
{
  "product_id": 1,
  "quantity": 100,
  "unit_price": 0.50,
  "supplier": "ABC Supplies",
  "invoice_number": "INV-2024-001",
  "notes": "Regular restock"
}
```

**Stock OUT Request:**
```json
{
  "product_id": 1,
  "quantity": 50,
  "unit_price": 1.20,
  "destination": "Site B",
  "reason": "sale",
  "notes": "Customer order #123"
}
```

### Dashboard

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard` | Dashboard summary data |

### Reports

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/reports` | Reports data |
| GET | `/reports/export/csv` | Export CSV |
| GET | `/reports/export/pdf` | Export PDF |
| GET | `/reports/categories` | Category statistics |

### Categories

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/categories` | List categories |
| POST | `/categories` | Create category |
| PUT | `/categories/:id` | Update category |
| DELETE | `/categories/:id` | Delete category |

---

## 🗄️ Database Schema

### Tables

| Table | Description |
|-------|-------------|
| `users` | System users with roles |
| `categories` | Product categories |
| `products` | Product catalog |
| `stock_entries` | Incoming stock records |
| `stock_exits` | Outgoing stock records |
| `notifications` | System notifications |
| `audit_logs` | Action audit trail |

### Key Relationships
```
users ──< stock_entries >── products
users ──< stock_exits >── products
categories ──< products
products ──< notifications
```

---

## 🔐 Security Features

- JWT token authentication
- Password hashing with bcrypt (10 rounds)
- Rate limiting (100 req/15min, 10 login/15min)
- Helmet.js security headers
- CORS configuration
- Input validation with express-validator
- SQL injection prevention (parameterized queries)
- Soft delete for products

---

## 📊 Default Data

The schema includes sample data:
- 8 product categories
- 1 admin user (admin/Admin@123)
- 8 sample products

---

## 🔔 Push Notifications

Low stock notifications are triggered automatically when product quantity drops below `min_quantity`. The mobile app uses `expo-notifications` for push notifications.

---

## 📱 Screens Overview

| Screen | Description |
|--------|-------------|
| Login | JWT authentication |
| Dashboard | KPIs, charts, quick actions |
| Products | List with search/filter |
| Product Detail | Full info + actions |
| Add Product | Create new product |
| Edit Product | Update product |
| Scanner | QR/Barcode camera scanner |
| Stock IN | Record incoming inventory |
| Stock OUT | Record outgoing inventory |
| History | Transaction audit trail |
| Reports | Analytics + export |
| Profile | User settings |

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -m 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit pull request

---

## 📄 License

MIT License - see LICENSE file for details.

---

**Built with ❤️ for warehouse management efficiency**
