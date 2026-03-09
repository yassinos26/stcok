"use client";

import { useState } from "react";

// ============ MOCK DATA ============
const mockProducts = [
  { id: 1, name: "Industrial Bolt M10", sku: "BOLT-M10-001", barcode: "1234567890123", category: "Mechanical", category_color: "#EF4444", purchase_price: 0.50, sale_price: 1.20, quantity: 500, min_quantity: 50, location: "A-01-01", status: "normal" },
  { id: 2, name: "Safety Helmet", sku: "HELM-001", barcode: "1234567890124", category: "Safety Equipment", category_color: "#F59E0B", purchase_price: 15.00, sale_price: 35.00, quantity: 25, min_quantity: 10, location: "B-02-01", status: "normal" },
  { id: 3, name: "Electric Motor 5HP", sku: "MOTOR-5HP-001", barcode: "1234567890125", category: "Electronics", category_color: "#3B82F6", purchase_price: 250.00, sale_price: 450.00, quantity: 8, min_quantity: 3, location: "C-01-01", status: "normal" },
  { id: 4, name: "Steel Pipe 2inch", sku: "PIPE-2IN-001", barcode: "1234567890126", category: "Raw Materials", category_color: "#10B981", purchase_price: 12.00, sale_price: 25.00, quantity: 150, min_quantity: 20, location: "A-03-01", status: "normal" },
  { id: 5, name: "Work Gloves L", sku: "GLOVE-L-001", barcode: "1234567890127", category: "Safety Equipment", category_color: "#F59E0B", purchase_price: 3.00, sale_price: 8.00, quantity: 3, min_quantity: 15, location: "B-01-01", status: "low_stock" },
  { id: 6, name: "Hydraulic Oil 20L", sku: "OIL-HYD-001", barcode: "1234567890128", category: "Chemicals", category_color: "#EC4899", purchase_price: 45.00, sale_price: 85.00, quantity: 30, min_quantity: 10, location: "D-01-01", status: "normal" },
  { id: 7, name: "Cardboard Box 50x40", sku: "BOX-5040-001", barcode: "1234567890129", category: "Packaging", category_color: "#6B7280", purchase_price: 1.50, sale_price: 3.50, quantity: 0, min_quantity: 50, location: "E-01-01", status: "out_of_stock" },
  { id: 8, name: "Digital Multimeter", sku: "MULT-DIG-001", barcode: "1234567890130", category: "Electronics", category_color: "#3B82F6", purchase_price: 35.00, sale_price: 75.00, quantity: 12, min_quantity: 5, location: "C-02-01", status: "normal" },
];

const mockTransactions = [
  { id: 1, type: "IN", product: "Industrial Bolt M10", quantity: 200, counterpart: "ABC Supplies", date: "2026-03-09", user: "admin" },
  { id: 2, type: "OUT", product: "Safety Helmet", quantity: 5, counterpart: "Site B", date: "2026-03-09", user: "operator1" },
  { id: 3, type: "IN", product: "Electric Motor 5HP", quantity: 3, counterpart: "TechParts Co", date: "2026-03-08", user: "admin" },
  { id: 4, type: "OUT", product: "Work Gloves L", quantity: 12, counterpart: "Warehouse A", date: "2026-03-08", user: "operator1" },
  { id: 5, type: "IN", product: "Hydraulic Oil 20L", quantity: 10, counterpart: "OilCorp", date: "2026-03-07", user: "manager1" },
  { id: 6, type: "OUT", product: "Steel Pipe 2inch", quantity: 30, counterpart: "Construction Site", date: "2026-03-07", user: "operator1" },
];

const monthlyData = [
  { month: "Oct", in: 450, out: 320 },
  { month: "Nov", in: 380, out: 290 },
  { month: "Dec", in: 520, out: 410 },
  { month: "Jan", in: 340, out: 280 },
  { month: "Feb", in: 490, out: 350 },
  { month: "Mar", in: 410, out: 290 },
];

const categoryData = [
  { name: "Electronics", count: 2, value: 5400, color: "#3B82F6" },
  { name: "Mechanical", count: 1, value: 600, color: "#EF4444" },
  { name: "Raw Materials", count: 1, value: 1800, color: "#10B981" },
  { name: "Safety Equipment", count: 2, value: 450, color: "#F59E0B" },
  { name: "Chemicals", count: 1, value: 1350, color: "#EC4899" },
  { name: "Packaging", count: 1, value: 0, color: "#6B7280" },
];

// ============ COMPONENTS ============

function StatCard({ icon, label, value, color, bg }: any) {
  return (
    <div className={`bg-white rounded-xl p-4 border-l-4 shadow-sm`} style={{ borderLeftColor: color }}>
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl" style={{ backgroundColor: bg }}>
          {icon}
        </div>
      </div>
      <div className="text-2xl font-black" style={{ color }}>{value}</div>
      <div className="text-xs text-gray-500 font-semibold mt-1">{label}</div>
    </div>
  );
}

function BarChart({ data }: { data: typeof monthlyData }) {
  const maxVal = Math.max(...data.flatMap(d => [d.in, d.out]));
  return (
    <div className="flex items-end gap-2 h-40 mt-4">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div className="w-full flex gap-0.5 items-end" style={{ height: 120 }}>
            <div
              className="flex-1 rounded-t-sm"
              style={{ height: `${(d.in / maxVal) * 100}%`, backgroundColor: "#10B981" }}
            />
            <div
              className="flex-1 rounded-t-sm"
              style={{ height: `${(d.out / maxVal) * 100}%`, backgroundColor: "#EF4444" }}
            />
          </div>
          <span className="text-xs text-gray-500">{d.month}</span>
        </div>
      ))}
    </div>
  );
}

function DonutChart({ data }: { data: typeof categoryData }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  let cumulative = 0;
  const segments = data.map(d => {
    const pct = total > 0 ? (d.value / total) * 100 : 0;
    const start = cumulative;
    cumulative += pct;
    return { ...d, pct, start };
  });

  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 36 36" className="w-24 h-24">
        {segments.map((seg, i) => {
          if (seg.pct === 0) return null;
          const r = 15.9155;
          const circumference = 2 * Math.PI * r;
          const dashArray = `${(seg.pct / 100) * circumference} ${circumference}`;
          const dashOffset = -((seg.start / 100) * circumference);
          return (
            <circle
              key={i}
              cx="18" cy="18" r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth="3.5"
              strokeDasharray={dashArray}
              strokeDashoffset={dashOffset}
              style={{ transform: "rotate(-90deg)", transformOrigin: "center" }}
            />
          );
        })}
        <circle cx="18" cy="18" r="12" fill="white" />
        <text x="18" y="20" textAnchor="middle" fontSize="4" fontWeight="bold" fill="#1E3A5F">
          ${(total / 1000).toFixed(1)}k
        </text>
      </svg>
      <div className="flex flex-col gap-1">
        {data.slice(0, 4).map((d, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
            <span className="text-xs text-gray-600">{d.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============ SCREENS ============

function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("Admin@123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = () => {
    if (!username || !password) { setError("Please enter credentials"); return; }
    setLoading(true);
    setError("");
    setTimeout(() => {
      if (username === "admin" && password === "Admin@123") {
        onLogin();
      } else {
        setError("Invalid credentials");
        setLoading(false);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "linear-gradient(135deg, #0F1E30 0%, #1E3A5F 50%, #2D5A8E 100%)" }}>
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center text-4xl border-2 border-white/30" style={{ backgroundColor: "rgba(255,255,255,0.15)" }}>
            📦
          </div>
          <h1 className="text-3xl font-black text-white tracking-wide">StockElabed</h1>
          <p className="text-white/70 text-sm mt-1">Warehouse Management System</p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-2xl p-6 shadow-2xl">
          <h2 className="text-xl font-bold text-gray-800 mb-1">Sign In</h2>
          <p className="text-sm text-gray-500 mb-5">Enter your credentials to continue</p>

          <div className="mb-4">
            <label className="text-sm font-semibold text-gray-600 block mb-1">Username or Email</label>
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 h-12">
              <span>👤</span>
              <input
                className="flex-1 bg-transparent text-sm outline-none"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="admin"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="text-sm font-semibold text-gray-600 block mb-1">Password</label>
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 h-12">
              <span>🔒</span>
              <input
                className="flex-1 bg-transparent text-sm outline-none"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
              <span>⚠️</span>
              <span className="text-red-600 text-sm">{error}</span>
            </div>
          )}

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full h-12 rounded-lg font-bold text-white flex items-center justify-center gap-2 transition-opacity"
            style={{ backgroundColor: "#1E3A5F", opacity: loading ? 0.7 : 1 }}
          >
            {loading ? "⏳ Signing in..." : "🔑 Sign In"}
          </button>

          <div className="mt-4 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-400">
            <p className="text-xs font-bold text-blue-600 mb-1">Demo Credentials:</p>
            <p className="text-xs text-gray-600">Username: <strong>admin</strong></p>
            <p className="text-xs text-gray-600">Password: <strong>Admin@123</strong></p>
          </div>
        </div>

        <p className="text-center text-white/40 text-xs mt-6">Warehouse Inventory Management v1.0</p>
      </div>
    </div>
  );
}

function DashboardScreen({ onNavigate }: { onNavigate: (screen: string) => void }) {
  const totalValue = mockProducts.reduce((s, p) => s + p.quantity * p.purchase_price, 0);
  const lowStock = mockProducts.filter(p => p.status === "low_stock" || p.status === "out_of_stock");

  return (
    <div className="p-4 space-y-4">
      {/* Welcome */}
      <div className="rounded-xl p-4 text-white" style={{ background: "linear-gradient(135deg, #0F1E30, #1E3A5F)" }}>
        <p className="text-white/70 text-sm">Welcome back,</p>
        <h2 className="text-xl font-black">Admin 👋</h2>
        <p className="text-white/60 text-xs mt-1">Monday, March 9, 2026</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard icon="📦" label="Total Products" value={mockProducts.length} color="#3B82F6" bg="#DBEAFE" />
        <StatCard icon="⚠️" label="Low Stock" value={lowStock.length} color="#F59E0B" bg="#FEF3C7" />
        <StatCard icon="📈" label="In Today" value="47" color="#10B981" bg="#D1FAE5" />
        <StatCard icon="📉" label="Out Today" value="23" color="#EF4444" bg="#FEE2E2" />
      </div>

      {/* Stock Value */}
      <div className="rounded-xl p-4 text-white" style={{ background: "linear-gradient(90deg, #1E3A5F, #2D5A8E)" }}>
        <div className="flex justify-between items-center">
          <div>
            <p className="text-white/70 text-xs">Total Stock Value</p>
            <p className="text-2xl font-black">${totalValue.toLocaleString("en-US", { minimumFractionDigits: 2 })}</p>
          </div>
          <div className="text-right">
            <p className="text-white/70 text-xs">Sale Value</p>
            <p className="text-lg font-bold text-yellow-400">
              ${mockProducts.reduce((s, p) => s + p.quantity * p.sale_price, 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <h3 className="font-bold text-gray-800 mb-3">Quick Actions</h3>
        <div className="grid grid-cols-4 gap-2">
          {[
            { icon: "➕", label: "Add Product", color: "#1E3A5F", screen: "add-product" },
            { icon: "📷", label: "Scan", color: "#3B82F6", screen: "scanner" },
            { icon: "⬇️", label: "Stock IN", color: "#10B981", screen: "stock-in" },
            { icon: "⬆️", label: "Stock OUT", color: "#EF4444", screen: "stock-out" },
          ].map((a, i) => (
            <button
              key={i}
              onClick={() => onNavigate(a.screen)}
              className="flex flex-col items-center gap-1 p-2 rounded-xl transition-transform active:scale-95"
              style={{ backgroundColor: a.color + "15" }}
            >
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" style={{ backgroundColor: a.color + "25" }}>
                {a.icon}
              </div>
              <span className="text-xs font-semibold text-gray-600">{a.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <h3 className="font-bold text-gray-800 mb-1">Stock Movement (6 Months)</h3>
        <div className="flex gap-4 text-xs mb-2">
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm inline-block" style={{ backgroundColor: "#10B981" }} /> Stock IN</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm inline-block" style={{ backgroundColor: "#EF4444" }} /> Stock OUT</span>
        </div>
        <BarChart data={monthlyData} />
      </div>

      {/* Category Distribution */}
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <h3 className="font-bold text-gray-800 mb-3">Category Distribution</h3>
        <DonutChart data={categoryData} />
      </div>

      {/* Low Stock Alert */}
      {lowStock.length > 0 && (
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-gray-800">⚠️ Low Stock Alert</h3>
            <button onClick={() => onNavigate("products")} className="text-xs font-semibold" style={{ color: "#1E3A5F" }}>See All</button>
          </div>
          {lowStock.map(p => (
            <div key={p.id} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.status === "out_of_stock" ? "#EF4444" : "#F59E0B" }} />
                <div>
                  <p className="text-sm font-semibold text-gray-800">{p.name}</p>
                  <p className="text-xs text-gray-500">{p.sku}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold" style={{ color: p.status === "out_of_stock" ? "#EF4444" : "#F59E0B" }}>{p.quantity}</p>
                <p className="text-xs text-gray-400">/ {p.min_quantity} min</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Recent Transactions */}
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-gray-800">Recent Transactions</h3>
          <button onClick={() => onNavigate("history")} className="text-xs font-semibold" style={{ color: "#1E3A5F" }}>See All</button>
        </div>
        {mockTransactions.slice(0, 4).map(tx => (
          <div key={tx.id} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
              style={{ backgroundColor: tx.type === "IN" ? "#D1FAE5" : "#FEE2E2" }}>
              {tx.type === "IN" ? "⬇️" : "⬆️"}
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-800">{tx.product}</p>
              <p className="text-xs text-gray-500">{tx.counterpart} • {tx.user}</p>
            </div>
            <div className="text-right">
              <p className="font-bold text-sm" style={{ color: tx.type === "IN" ? "#10B981" : "#EF4444" }}>
                {tx.type === "IN" ? "+" : "-"}{tx.quantity}
              </p>
              <p className="text-xs text-gray-400">{tx.date}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProductsScreen({ onNavigate }: { onNavigate: (screen: string, data?: any) => void }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");

  const filtered = mockProducts.filter(p => {
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase());
    const matchFilter = !filter || p.status === filter;
    return matchSearch && matchFilter;
  });

  const getStatusColor = (status: string) => {
    if (status === "out_of_stock") return "#EF4444";
    if (status === "low_stock") return "#F59E0B";
    return "#10B981";
  };

  const getStatusLabel = (status: string) => {
    if (status === "out_of_stock") return "Out of Stock";
    if (status === "low_stock") return "Low Stock";
    return "In Stock";
  };

  return (
    <div className="p-4 space-y-3">
      {/* Search */}
      <div className="flex gap-2">
        <div className="flex-1 flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 h-11 shadow-sm">
          <span>🔍</span>
          <input
            className="flex-1 text-sm outline-none"
            placeholder="Search products, SKU, barcode..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <button
          onClick={() => onNavigate("scanner")}
          className="w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-sm"
          style={{ backgroundColor: "#1E3A5F" }}
        >
          📷
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide">
        {[
          { label: "All", value: "" },
          { label: "Low Stock", value: "low_stock" },
          { label: "Out of Stock", value: "out_of_stock" },
          { label: "Normal", value: "normal" },
        ].map(f => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className="px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors"
            style={{
              backgroundColor: filter === f.value ? "#1E3A5F" : "white",
              color: filter === f.value ? "white" : "#64748B",
              borderColor: filter === f.value ? "#1E3A5F" : "#E2E8F0",
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Products List */}
      <div className="space-y-2">
        {filtered.map(p => (
          <button
            key={p.id}
            onClick={() => onNavigate("product-detail", p)}
            className="w-full bg-white rounded-xl p-3 shadow-sm flex items-center gap-3 text-left"
          >
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-xl" style={{ backgroundColor: p.category_color + "20" }}>
              📦
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-gray-800 text-sm truncate">{p.name}</p>
              <p className="text-xs text-gray-500">{p.sku} • {p.category}</p>
              <p className="text-xs text-gray-400">📍 {p.location}</p>
            </div>
            <div className="text-right">
              <p className="text-xl font-black" style={{ color: getStatusColor(p.status) }}>{p.quantity}</p>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: getStatusColor(p.status) + "20", color: getStatusColor(p.status) }}>
                {getStatusLabel(p.status)}
              </span>
              <p className="text-xs text-gray-400 mt-0.5">${p.sale_price}</p>
            </div>
          </button>
        ))}
      </div>

      {/* FAB */}
      <button
        onClick={() => onNavigate("add-product")}
        className="fixed bottom-20 right-4 w-14 h-14 rounded-full text-white text-2xl shadow-lg flex items-center justify-center"
        style={{ backgroundColor: "#1E3A5F" }}
      >
        ➕
      </button>
    </div>
  );
}

function ProductDetailScreen({ product, onNavigate }: { product: any; onNavigate: (screen: string, data?: any) => void }) {
  if (!product) return null;
  const getStatusColor = (status: string) => {
    if (status === "out_of_stock") return "#EF4444";
    if (status === "low_stock") return "#F59E0B";
    return "#10B981";
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="rounded-xl p-5 text-white text-center" style={{ background: "linear-gradient(135deg, #0F1E30, #1E3A5F)" }}>
        <div className="w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center text-3xl" style={{ backgroundColor: "rgba(255,255,255,0.15)" }}>
          📦
        </div>
        <h2 className="text-xl font-black">{product.name}</h2>
        <p className="text-white/70 text-sm">SKU: {product.sku}</p>
        <span className="inline-flex items-center gap-1 mt-2 px-3 py-1 rounded-full text-sm font-bold"
          style={{ backgroundColor: getStatusColor(product.status) + "30", color: getStatusColor(product.status) }}>
          <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: getStatusColor(product.status) }} />
          {product.status === "out_of_stock" ? "Out of Stock" : product.status === "low_stock" ? "Low Stock" : "In Stock"}
        </span>
      </div>

      {/* Quantity */}
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <div className="grid grid-cols-3 divide-x divide-gray-100">
          <div className="text-center px-2">
            <p className="text-xs text-gray-500 mb-1">Current Stock</p>
            <p className="text-3xl font-black" style={{ color: getStatusColor(product.status) }}>{product.quantity}</p>
            <p className="text-xs text-gray-400">pcs</p>
          </div>
          <div className="text-center px-2">
            <p className="text-xs text-gray-500 mb-1">Min Stock</p>
            <p className="text-3xl font-black text-gray-700">{product.min_quantity}</p>
            <p className="text-xs text-gray-400">pcs</p>
          </div>
          <div className="text-center px-2">
            <p className="text-xs text-gray-500 mb-1">Max Stock</p>
            <p className="text-3xl font-black text-gray-700">1000</p>
            <p className="text-xs text-gray-400">pcs</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="grid grid-cols-3 gap-2">
        <button onClick={() => onNavigate("stock-in", product)} className="flex flex-col items-center gap-1 p-3 rounded-xl text-white" style={{ backgroundColor: "#10B981" }}>
          <span className="text-xl">⬇️</span>
          <span className="text-xs font-bold">Stock IN</span>
        </button>
        <button onClick={() => onNavigate("stock-out", product)} className="flex flex-col items-center gap-1 p-3 rounded-xl text-white" style={{ backgroundColor: "#EF4444" }}>
          <span className="text-xl">⬆️</span>
          <span className="text-xs font-bold">Stock OUT</span>
        </button>
        <button onClick={() => onNavigate("edit-product", product)} className="flex flex-col items-center gap-1 p-3 rounded-xl text-white" style={{ backgroundColor: "#1E3A5F" }}>
          <span className="text-xl">✏️</span>
          <span className="text-xs font-bold">Edit</span>
        </button>
      </div>

      {/* Details */}
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <h3 className="font-bold text-gray-800 mb-3 pb-2 border-b border-gray-100">Product Information</h3>
        {[
          { label: "Category", value: product.category },
          { label: "Barcode", value: product.barcode },
          { label: "Location", value: product.location },
          { label: "Unit", value: "pcs" },
        ].map((row, i) => (
          <div key={i} className="flex justify-between py-2 border-b border-gray-50 last:border-0">
            <span className="text-sm text-gray-500">{row.label}</span>
            <span className="text-sm font-semibold text-gray-800">{row.value}</span>
          </div>
        ))}
      </div>

      {/* Pricing */}
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <h3 className="font-bold text-gray-800 mb-3 pb-2 border-b border-gray-100">Pricing</h3>
        <div className="grid grid-cols-3 text-center">
          <div>
            <p className="text-xs text-gray-500 mb-1">Purchase</p>
            <p className="font-bold text-gray-800">${product.purchase_price}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">Sale Price</p>
            <p className="font-bold" style={{ color: "#10B981" }}>${product.sale_price}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">Stock Value</p>
            <p className="font-bold" style={{ color: "#1E3A5F" }}>${(product.quantity * product.purchase_price).toFixed(2)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function AddProductScreen({ onNavigate, prefill }: { onNavigate: (screen: string) => void; prefill?: any }) {
  const [form, setForm] = useState({
    name: prefill?.name || "",
    sku: "",
    barcode: prefill?.barcode || "",
    category: "",
    purchase_price: "0",
    sale_price: "0",
    quantity: "0",
    min_quantity: "5",
    location: "",
  });
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    if (!form.name) return;
    setSaved(true);
    setTimeout(() => onNavigate("products"), 1500);
  };

  if (saved) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <div className="text-6xl mb-4">✅</div>
        <h2 className="text-xl font-black text-gray-800">Product Created!</h2>
        <p className="text-gray-500 text-sm mt-2">Redirecting to products...</p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4 pb-8">
      <div className="bg-white rounded-xl p-4 shadow-sm space-y-3">
        <h3 className="font-bold text-gray-800 pb-2 border-b border-gray-100">Basic Information</h3>
        {[
          { label: "Product Name *", key: "name", placeholder: "Enter product name" },
          { label: "SKU", key: "sku", placeholder: "SKU-001" },
          { label: "Barcode", key: "barcode", placeholder: "1234567890" },
          { label: "Location", key: "location", placeholder: "A-01-01" },
        ].map(f => (
          <div key={f.key}>
            <label className="text-xs font-semibold text-gray-500 block mb-1">{f.label}</label>
            <input
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 h-10 text-sm outline-none focus:border-blue-400"
              placeholder={f.placeholder}
              value={(form as any)[f.key]}
              onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
            />
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm space-y-3">
        <h3 className="font-bold text-gray-800 pb-2 border-b border-gray-100">Pricing & Stock</h3>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: "Purchase Price ($)", key: "purchase_price" },
            { label: "Sale Price ($)", key: "sale_price" },
            { label: "Initial Quantity", key: "quantity" },
            { label: "Min Quantity", key: "min_quantity" },
          ].map(f => (
            <div key={f.key}>
              <label className="text-xs font-semibold text-gray-500 block mb-1">{f.label}</label>
              <input
                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 h-10 text-sm outline-none focus:border-blue-400"
                type="number"
                value={(form as any)[f.key]}
                onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
              />
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={handleSave}
        className="w-full h-12 rounded-xl font-bold text-white flex items-center justify-center gap-2"
        style={{ backgroundColor: "#1E3A5F" }}
      >
        ✅ Create Product
      </button>
    </div>
  );
}

function StockInScreen({ product, onNavigate }: { product?: any; onNavigate: (screen: string) => void }) {
  const [selectedProduct, setSelectedProduct] = useState(product || null);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ quantity: "", unit_price: product?.purchase_price?.toString() || "", supplier: "", invoice: "" });
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    if (!selectedProduct || !form.quantity) return;
    setSaved(true);
    setTimeout(() => onNavigate("dashboard"), 1500);
  };

  if (saved) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <div className="text-6xl mb-4">✅</div>
        <h2 className="text-xl font-black text-gray-800">Stock Entry Recorded!</h2>
        <p className="text-gray-500 text-sm mt-2">+{form.quantity} units of {selectedProduct?.name}</p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4 pb-8">
      <div className="rounded-xl p-4 text-white text-center" style={{ background: "linear-gradient(135deg, #059669, #10B981)" }}>
        <div className="text-4xl mb-2">⬇️</div>
        <h2 className="text-xl font-black">Stock Entry (IN)</h2>
        <p className="text-white/70 text-sm">Record incoming inventory</p>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm">
        <h3 className="font-bold text-gray-800 pb-2 border-b border-gray-100 mb-3">Select Product</h3>
        {selectedProduct ? (
          <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-xl p-3">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-xl">📦</div>
            <div className="flex-1">
              <p className="font-bold text-sm text-gray-800">{selectedProduct.name}</p>
              <p className="text-xs text-gray-500">Stock: {selectedProduct.quantity}</p>
            </div>
            <button onClick={() => setSelectedProduct(null)} className="text-gray-400">✕</button>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 h-10 mb-2">
              <span>🔍</span>
              <input className="flex-1 text-sm outline-none bg-transparent" placeholder="Search product..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            {search && (
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                {mockProducts.filter(p => p.name.toLowerCase().includes(search.toLowerCase())).slice(0, 4).map(p => (
                  <button key={p.id} onClick={() => { setSelectedProduct(p); setForm(prev => ({ ...prev, unit_price: p.purchase_price.toString() })); setSearch(""); }}
                    className="w-full flex items-center justify-between p-3 border-b border-gray-50 last:border-0 text-left hover:bg-gray-50">
                    <div>
                      <p className="text-sm font-semibold">{p.name}</p>
                      <p className="text-xs text-gray-500">{p.sku} • Stock: {p.quantity}</p>
                    </div>
                    <span>›</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm space-y-3">
        <h3 className="font-bold text-gray-800 pb-2 border-b border-gray-100">Entry Details</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-1">Quantity *</label>
            <input className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 h-10 text-sm outline-none" type="number" placeholder="0" value={form.quantity} onChange={e => setForm(prev => ({ ...prev, quantity: e.target.value }))} />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-1">Unit Price ($)</label>
            <input className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 h-10 text-sm outline-none" type="number" placeholder="0.00" value={form.unit_price} onChange={e => setForm(prev => ({ ...prev, unit_price: e.target.value }))} />
          </div>
        </div>
        {form.quantity && form.unit_price && (
          <div className="flex justify-between items-center bg-green-50 rounded-lg p-3">
            <span className="text-sm font-semibold text-green-700">Total Value:</span>
            <span className="text-lg font-black text-green-700">${(parseInt(form.quantity) * parseFloat(form.unit_price)).toFixed(2)}</span>
          </div>
        )}
        <div>
          <label className="text-xs font-semibold text-gray-500 block mb-1">Supplier</label>
          <input className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 h-10 text-sm outline-none" placeholder="Supplier name" value={form.supplier} onChange={e => setForm(prev => ({ ...prev, supplier: e.target.value }))} />
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-500 block mb-1">Invoice Number</label>
          <input className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 h-10 text-sm outline-none" placeholder="INV-001" value={form.invoice} onChange={e => setForm(prev => ({ ...prev, invoice: e.target.value }))} />
        </div>
      </div>

      <button onClick={handleSave} className="w-full h-12 rounded-xl font-bold text-white flex items-center justify-center gap-2" style={{ backgroundColor: "#10B981" }}>
        ⬇️ Record Stock Entry
      </button>
    </div>
  );
}

function StockOutScreen({ product, onNavigate }: { product?: any; onNavigate: (screen: string) => void }) {
  const [selectedProduct, setSelectedProduct] = useState(product || null);
  const [search, setSearch] = useState("");
  const [reason, setReason] = useState("sale");
  const [form, setForm] = useState({ quantity: "", unit_price: product?.sale_price?.toString() || "", destination: "" });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const handleSave = () => {
    if (!selectedProduct || !form.quantity) return;
    if (parseInt(form.quantity) > selectedProduct.quantity) {
      setError(`Only ${selectedProduct.quantity} units available`);
      return;
    }
    setSaved(true);
    setTimeout(() => onNavigate("dashboard"), 1500);
  };

  if (saved) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <div className="text-6xl mb-4">✅</div>
        <h2 className="text-xl font-black text-gray-800">Stock Exit Recorded!</h2>
        <p className="text-gray-500 text-sm mt-2">-{form.quantity} units of {selectedProduct?.name}</p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4 pb-8">
      <div className="rounded-xl p-4 text-white text-center" style={{ background: "linear-gradient(135deg, #DC2626, #EF4444)" }}>
        <div className="text-4xl mb-2">⬆️</div>
        <h2 className="text-xl font-black">Stock Exit (OUT)</h2>
        <p className="text-white/70 text-sm">Record outgoing inventory</p>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm">
        <h3 className="font-bold text-gray-800 pb-2 border-b border-gray-100 mb-3">Select Product</h3>
        {selectedProduct ? (
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl p-3">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-xl">📦</div>
            <div className="flex-1">
              <p className="font-bold text-sm text-gray-800">{selectedProduct.name}</p>
              <p className="text-xs text-gray-500">Available: {selectedProduct.quantity}</p>
            </div>
            <button onClick={() => setSelectedProduct(null)} className="text-gray-400">✕</button>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 h-10 mb-2">
              <span>🔍</span>
              <input className="flex-1 text-sm outline-none bg-transparent" placeholder="Search product..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            {search && (
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                {mockProducts.filter(p => p.name.toLowerCase().includes(search.toLowerCase())).slice(0, 4).map(p => (
                  <button key={p.id} onClick={() => { setSelectedProduct(p); setForm(prev => ({ ...prev, unit_price: p.sale_price.toString() })); setSearch(""); }}
                    className="w-full flex items-center justify-between p-3 border-b border-gray-50 last:border-0 text-left hover:bg-gray-50">
                    <div>
                      <p className="text-sm font-semibold">{p.name}</p>
                      <p className="text-xs text-gray-500">{p.sku} • Stock: {p.quantity}</p>
                    </div>
                    <span>›</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm">
        <h3 className="font-bold text-gray-800 pb-2 border-b border-gray-100 mb-3">Exit Reason</h3>
        <div className="flex flex-wrap gap-2">
          {["sale", "transfer", "damage", "expired", "return", "other"].map(r => (
            <button key={r} onClick={() => setReason(r)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold capitalize border transition-colors"
              style={{ backgroundColor: reason === r ? "#EF4444" : "white", color: reason === r ? "white" : "#64748B", borderColor: reason === r ? "#EF4444" : "#E2E8F0" }}>
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm space-y-3">
        <h3 className="font-bold text-gray-800 pb-2 border-b border-gray-100">Exit Details</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-1">Quantity *</label>
            <input className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 h-10 text-sm outline-none" type="number" placeholder="0" value={form.quantity} onChange={e => { setForm(prev => ({ ...prev, quantity: e.target.value })); setError(""); }} />
            {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-1">Unit Price ($)</label>
            <input className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 h-10 text-sm outline-none" type="number" placeholder="0.00" value={form.unit_price} onChange={e => setForm(prev => ({ ...prev, unit_price: e.target.value }))} />
          </div>
        </div>
        {form.quantity && form.unit_price && (
          <div className="flex justify-between items-center bg-red-50 rounded-lg p-3">
            <span className="text-sm font-semibold text-red-700">Total Value:</span>
            <span className="text-lg font-black text-red-700">${(parseInt(form.quantity) * parseFloat(form.unit_price)).toFixed(2)}</span>
          </div>
        )}
        <div>
          <label className="text-xs font-semibold text-gray-500 block mb-1">Destination</label>
          <input className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 h-10 text-sm outline-none" placeholder="Customer / Location" value={form.destination} onChange={e => setForm(prev => ({ ...prev, destination: e.target.value }))} />
        </div>
      </div>

      <button onClick={handleSave} className="w-full h-12 rounded-xl font-bold text-white flex items-center justify-center gap-2" style={{ backgroundColor: "#EF4444" }}>
        ⬆️ Record Stock Exit
      </button>
    </div>
  );
}

function HistoryScreen() {
  const [typeFilter, setTypeFilter] = useState("");
  const [search, setSearch] = useState("");

  const filtered = mockTransactions.filter(tx => {
    const matchType = !typeFilter || tx.type === typeFilter;
    const matchSearch = !search || tx.product.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  return (
    <div className="p-4 space-y-3">
      <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 h-11 shadow-sm">
        <span>🔍</span>
        <input className="flex-1 text-sm outline-none" placeholder="Search transactions..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="flex gap-2">
        {[{ label: "All", value: "" }, { label: "Stock IN", value: "IN" }, { label: "Stock OUT", value: "OUT" }].map(f => (
          <button key={f.value} onClick={() => setTypeFilter(f.value)}
            className="px-3 py-1.5 rounded-full text-xs font-semibold border"
            style={{ backgroundColor: typeFilter === f.value ? "#1E3A5F" : "white", color: typeFilter === f.value ? "white" : "#64748B", borderColor: typeFilter === f.value ? "#1E3A5F" : "#E2E8F0" }}>
            {f.label}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.map(tx => (
          <div key={tx.id} className="bg-white rounded-xl p-3 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
              style={{ backgroundColor: tx.type === "IN" ? "#D1FAE5" : "#FEE2E2" }}>
              {tx.type === "IN" ? "⬇️" : "⬆️"}
            </div>
            <div className="flex-1">
              <p className="font-bold text-sm text-gray-800">{tx.product}</p>
              <p className="text-xs text-gray-500">{tx.counterpart} • {tx.user}</p>
              <p className="text-xs text-gray-400">{tx.date}</p>
            </div>
            <div className="text-right">
              <p className="font-black text-lg" style={{ color: tx.type === "IN" ? "#10B981" : "#EF4444" }}>
                {tx.type === "IN" ? "+" : "-"}{tx.quantity}
              </p>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                style={{ backgroundColor: tx.type === "IN" ? "#D1FAE5" : "#FEE2E2", color: tx.type === "IN" ? "#10B981" : "#EF4444" }}>
                {tx.type}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReportsScreen() {
  const [period, setPeriod] = useState("monthly");
  const totalIn = mockTransactions.filter(t => t.type === "IN").reduce((s, t) => s + t.quantity, 0);
  const totalOut = mockTransactions.filter(t => t.type === "OUT").reduce((s, t) => s + t.quantity, 0);
  const lowStock = mockProducts.filter(p => p.status === "low_stock" || p.status === "out_of_stock");

  return (
    <div className="p-4 space-y-4">
      {/* Period Selector */}
      <div className="flex gap-2 bg-white rounded-xl p-1 shadow-sm">
        {["daily", "monthly", "yearly"].map(p => (
          <button key={p} onClick={() => setPeriod(p)}
            className="flex-1 py-2 rounded-lg text-sm font-semibold capitalize transition-colors"
            style={{ backgroundColor: period === p ? "#1E3A5F" : "transparent", color: period === p ? "white" : "#64748B" }}>
            {p}
          </button>
        ))}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-xl p-4 shadow-sm border-l-4" style={{ borderLeftColor: "#10B981" }}>
          <p className="text-xs text-gray-500 mb-1">Total Stock IN</p>
          <p className="text-2xl font-black" style={{ color: "#10B981" }}>{totalIn}</p>
          <p className="text-xs text-gray-400">units received</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border-l-4" style={{ borderLeftColor: "#EF4444" }}>
          <p className="text-xs text-gray-500 mb-1">Total Stock OUT</p>
          <p className="text-2xl font-black" style={{ color: "#EF4444" }}>{totalOut}</p>
          <p className="text-xs text-gray-400">units dispatched</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border-l-4" style={{ borderLeftColor: "#3B82F6" }}>
          <p className="text-xs text-gray-500 mb-1">Total Products</p>
          <p className="text-2xl font-black" style={{ color: "#3B82F6" }}>{mockProducts.length}</p>
          <p className="text-xs text-gray-400">active items</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border-l-4" style={{ borderLeftColor: "#F59E0B" }}>
          <p className="text-xs text-gray-500 mb-1">Low Stock Items</p>
          <p className="text-2xl font-black" style={{ color: "#F59E0B" }}>{lowStock.length}</p>
          <p className="text-xs text-gray-400">need attention</p>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <h3 className="font-bold text-gray-800 mb-1">Stock Movement Chart</h3>
        <div className="flex gap-4 text-xs mb-2">
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm inline-block" style={{ backgroundColor: "#10B981" }} /> IN</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm inline-block" style={{ backgroundColor: "#EF4444" }} /> OUT</span>
        </div>
        <BarChart data={monthlyData} />
      </div>

      {/* Top Products */}
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <h3 className="font-bold text-gray-800 mb-3 pb-2 border-b border-gray-100">Top Products by Value</h3>
        {mockProducts.sort((a, b) => (b.quantity * b.purchase_price) - (a.quantity * a.purchase_price)).slice(0, 5).map((p, i) => (
          <div key={p.id} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
            <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ backgroundColor: "#1E3A5F" }}>{i + 1}</span>
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-800">{p.name}</p>
              <p className="text-xs text-gray-500">{p.quantity} units</p>
            </div>
            <p className="font-bold text-sm" style={{ color: "#1E3A5F" }}>${(p.quantity * p.purchase_price).toFixed(0)}</p>
          </div>
        ))}
      </div>

      {/* Low Stock Report */}
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <h3 className="font-bold text-gray-800 mb-3 pb-2 border-b border-gray-100">⚠️ Low Stock Report</h3>
        {lowStock.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">All products are well stocked! ✅</p>
        ) : (
          lowStock.map(p => (
            <div key={p.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
              <div>
                <p className="text-sm font-semibold text-gray-800">{p.name}</p>
                <p className="text-xs text-gray-500">{p.sku} • {p.location}</p>
              </div>
              <div className="text-right">
                <p className="font-bold" style={{ color: p.status === "out_of_stock" ? "#EF4444" : "#F59E0B" }}>{p.quantity}</p>
                <p className="text-xs text-gray-400">min: {p.min_quantity}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Export Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button className="flex items-center justify-center gap-2 h-11 rounded-xl border-2 font-semibold text-sm" style={{ borderColor: "#10B981", color: "#10B981" }}>
          📊 Export CSV
        </button>
        <button className="flex items-center justify-center gap-2 h-11 rounded-xl border-2 font-semibold text-sm" style={{ borderColor: "#EF4444", color: "#EF4444" }}>
          📄 Export PDF
        </button>
      </div>
    </div>
  );
}

function ScannerScreen({ onNavigate }: { onNavigate: (screen: string, data?: any) => void }) {
  const [scanned, setScanned] = useState(false);
  const [result, setResult] = useState<any>(null);

  const simulateScan = (barcode: string) => {
    const found = mockProducts.find(p => p.barcode === barcode);
    setScanned(true);
    setResult({ barcode, found });
  };

  return (
    <div className="p-4 space-y-4">
      <div className="rounded-xl overflow-hidden" style={{ background: "#000", aspectRatio: "1" }}>
        <div className="relative w-full h-full flex items-center justify-center" style={{ background: "linear-gradient(135deg, #1a1a2e, #16213e, #0f3460)" }}>
          {/* Scan area */}
          <div className="relative w-48 h-48">
            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-yellow-400 rounded-tl-sm" />
            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-yellow-400 rounded-tr-sm" />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-yellow-400 rounded-bl-sm" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-yellow-400 rounded-br-sm" />
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-yellow-400 opacity-70" />
            <div className="flex items-center justify-center h-full">
              <span className="text-5xl">📷</span>
            </div>
          </div>
          <p className="absolute bottom-6 text-white/70 text-sm">Point camera at barcode or QR code</p>
        </div>
      </div>

      {/* Simulate scan */}
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <h3 className="font-bold text-gray-800 mb-3">Simulate Scan (Demo)</h3>
        <div className="space-y-2">
          {mockProducts.slice(0, 4).map(p => (
            <button key={p.id} onClick={() => simulateScan(p.barcode)}
              className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200 text-left hover:bg-blue-50 transition-colors">
              <div>
                <p className="text-sm font-semibold text-gray-800">{p.name}</p>
                <p className="text-xs text-gray-500">Barcode: {p.barcode}</p>
              </div>
              <span className="text-gray-400">📷</span>
            </button>
          ))}
        </div>
      </div>

      {/* Scan Result */}
      {scanned && result && (
        <div className={`rounded-xl p-4 shadow-sm ${result.found ? "bg-green-50 border border-green-200" : "bg-yellow-50 border border-yellow-200"}`}>
          <h3 className="font-bold mb-2">{result.found ? "✅ Product Found!" : "❓ Product Not Found"}</h3>
          <p className="text-sm text-gray-600 mb-3">Barcode: {result.barcode}</p>
          {result.found ? (
            <div className="space-y-2">
              <p className="font-semibold text-gray-800">{result.found.name}</p>
              <p className="text-sm text-gray-500">Stock: {result.found.quantity} units</p>
              <div className="flex gap-2">
                <button onClick={() => onNavigate("product-detail", result.found)} className="flex-1 py-2 rounded-lg text-white text-sm font-bold" style={{ backgroundColor: "#1E3A5F" }}>
                  View Details
                </button>
                <button onClick={() => onNavigate("stock-in", result.found)} className="flex-1 py-2 rounded-lg text-white text-sm font-bold" style={{ backgroundColor: "#10B981" }}>
                  Stock IN
                </button>
              </div>
            </div>
          ) : (
            <button onClick={() => onNavigate("add-product", { barcode: result.barcode })} className="w-full py-2 rounded-lg text-white text-sm font-bold" style={{ backgroundColor: "#F59E0B" }}>
              ➕ Create New Product
            </button>
          )}
          <button onClick={() => { setScanned(false); setResult(null); }} className="w-full mt-2 py-2 rounded-lg text-gray-600 text-sm font-semibold bg-gray-100 rounded-lg">
            🔄 Scan Again
          </button>
        </div>
      )}
    </div>
  );
}

function ProfileScreen({ onLogout }: { onLogout: () => void }) {
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({ first_name: "System", last_name: "Administrator", phone: "+1 234 567 890" });

  return (
    <div className="p-4 space-y-4">
      {/* Profile Header */}
      <div className="rounded-xl p-6 text-white text-center" style={{ background: "linear-gradient(135deg, #0F1E30, #1E3A5F)" }}>
        <div className="w-20 h-20 rounded-full mx-auto mb-3 flex items-center justify-center text-4xl border-4 border-white/30" style={{ backgroundColor: "rgba(255,255,255,0.15)" }}>
          👤
        </div>
        <h2 className="text-xl font-black">System Administrator</h2>
        <p className="text-white/70 text-sm">admin@warehouse.com</p>
        <span className="inline-block mt-2 px-3 py-1 rounded-full text-xs font-bold bg-yellow-400 text-yellow-900">
          ADMIN
        </span>
      </div>

      {/* Profile Info */}
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <div className="flex justify-between items-center mb-3 pb-2 border-b border-gray-100">
          <h3 className="font-bold text-gray-800">Profile Information</h3>
          <button onClick={() => setEditMode(!editMode)} className="text-sm font-semibold" style={{ color: "#1E3A5F" }}>
            {editMode ? "Cancel" : "✏️ Edit"}
          </button>
        </div>
        {editMode ? (
          <div className="space-y-3">
            {[
              { label: "First Name", key: "first_name" },
              { label: "Last Name", key: "last_name" },
              { label: "Phone", key: "phone" },
            ].map(f => (
              <div key={f.key}>
                <label className="text-xs font-semibold text-gray-500 block mb-1">{f.label}</label>
                <input
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 h-10 text-sm outline-none"
                  value={(form as any)[f.key]}
                  onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                />
              </div>
            ))}
            <button onClick={() => setEditMode(false)} className="w-full h-10 rounded-lg text-white font-bold text-sm" style={{ backgroundColor: "#1E3A5F" }}>
              Save Changes
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {[
              { label: "Username", value: "admin" },
              { label: "Email", value: "admin@warehouse.com" },
              { label: "First Name", value: form.first_name },
              { label: "Last Name", value: form.last_name },
              { label: "Phone", value: form.phone },
              { label: "Role", value: "Administrator" },
            ].map((row, i) => (
              <div key={i} className="flex justify-between py-2 border-b border-gray-50 last:border-0">
                <span className="text-sm text-gray-500">{row.label}</span>
                <span className="text-sm font-semibold text-gray-800">{row.value}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <h3 className="font-bold text-gray-800 mb-3 pb-2 border-b border-gray-100">My Activity</h3>
        <div className="grid grid-cols-3 text-center">
          <div>
            <p className="text-2xl font-black" style={{ color: "#1E3A5F" }}>47</p>
            <p className="text-xs text-gray-500">Transactions</p>
          </div>
          <div>
            <p className="text-2xl font-black" style={{ color: "#10B981" }}>23</p>
            <p className="text-xs text-gray-500">Stock IN</p>
          </div>
          <div>
            <p className="text-2xl font-black" style={{ color: "#EF4444" }}>24</p>
            <p className="text-xs text-gray-500">Stock OUT</p>
          </div>
        </div>
      </div>

      {/* Settings */}
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <h3 className="font-bold text-gray-800 mb-3 pb-2 border-b border-gray-100">Settings</h3>
        {[
          { icon: "🔔", label: "Push Notifications", value: "Enabled" },
          { icon: "🌐", label: "Language", value: "English" },
          { icon: "🎨", label: "Theme", value: "Light" },
          { icon: "📱", label: "App Version", value: "1.0.0" },
        ].map((s, i) => (
          <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
            <div className="flex items-center gap-2">
              <span>{s.icon}</span>
              <span className="text-sm text-gray-700">{s.label}</span>
            </div>
            <span className="text-sm text-gray-500">{s.value}</span>
          </div>
        ))}
      </div>

      {/* Logout */}
      <button
        onClick={onLogout}
        className="w-full h-12 rounded-xl font-bold text-red-500 border-2 border-red-200 flex items-center justify-center gap-2"
      >
        🚪 Sign Out
      </button>
    </div>
  );
}

// ============ MAIN APP ============

type Screen = "login" | "dashboard" | "products" | "product-detail" | "add-product" | "edit-product" | "scanner" | "stock-in" | "stock-out" | "history" | "reports" | "profile";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState<Screen>("dashboard");
  const [screenData, setScreenData] = useState<any>(null);
  const [currentScreen, setCurrentScreen] = useState<Screen>("dashboard");

  const navigate = (screen: string, data?: any) => {
    setCurrentScreen(screen as Screen);
    setScreenData(data || null);
    if (["dashboard", "products", "history", "reports", "profile"].includes(screen)) {
      setActiveTab(screen as Screen);
    }
  };

  if (!isLoggedIn) {
    return <LoginScreen onLogin={() => setIsLoggedIn(true)} />;
  }

  const tabs = [
    { id: "dashboard", icon: "🏠", label: "Dashboard" },
    { id: "products", icon: "📦", label: "Products" },
    { id: "history", icon: "🕐", label: "History" },
    { id: "reports", icon: "📊", label: "Reports" },
    { id: "profile", icon: "👤", label: "Profile" },
  ];

  const renderScreen = () => {
    switch (currentScreen) {
      case "dashboard": return <DashboardScreen onNavigate={navigate} />;
      case "products": return <ProductsScreen onNavigate={navigate} />;
      case "product-detail": return <ProductDetailScreen product={screenData} onNavigate={navigate} />;
      case "add-product": return <AddProductScreen onNavigate={navigate} prefill={screenData} />;
      case "edit-product": return <AddProductScreen onNavigate={navigate} prefill={screenData} />;
      case "scanner": return <ScannerScreen onNavigate={navigate} />;
      case "stock-in": return <StockInScreen product={screenData} onNavigate={navigate} />;
      case "stock-out": return <StockOutScreen product={screenData} onNavigate={navigate} />;
      case "history": return <HistoryScreen />;
      case "reports": return <ReportsScreen />;
      case "profile": return <ProfileScreen onLogout={() => setIsLoggedIn(false)} />;
      default: return <DashboardScreen onNavigate={navigate} />;
    }
  };

  const getScreenTitle = () => {
    const titles: Record<string, string> = {
      dashboard: "📦 Warehouse Manager",
      products: "Products",
      "product-detail": "Product Details",
      "add-product": "Add Product",
      "edit-product": "Edit Product",
      scanner: "Scan Product",
      "stock-in": "Stock Entry (IN)",
      "stock-out": "Stock Exit (OUT)",
      history: "Transaction History",
      reports: "Reports & Analytics",
      profile: "My Profile",
    };
    return titles[currentScreen] || "Warehouse Manager";
  };

  const isTabScreen = ["dashboard", "products", "history", "reports", "profile"].includes(currentScreen);

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "linear-gradient(135deg, #1E3A5F 0%, #2D5A8E 100%)" }}>
      {/* Mobile Frame */}
      <div className="relative" style={{ width: 390, height: 844 }}>
        {/* Phone frame */}
        <div className="absolute inset-0 rounded-[50px] border-8 border-gray-800 shadow-2xl overflow-hidden bg-gray-100">
          {/* Status bar */}
          <div className="h-10 flex items-center justify-between px-6 text-white text-xs font-semibold" style={{ backgroundColor: "#1E3A5F" }}>
            <span>9:41</span>
            <div className="flex items-center gap-1">
              <span>📶</span>
              <span>🔋</span>
            </div>
          </div>

          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3 text-white" style={{ backgroundColor: "#1E3A5F" }}>
            {!isTabScreen && (
              <button onClick={() => navigate(activeTab)} className="text-white/80 hover:text-white">
                ‹
              </button>
            )}
            <h1 className="font-bold text-base flex-1">{getScreenTitle()}</h1>
            {currentScreen === "products" && (
              <button onClick={() => navigate("scanner")} className="text-white/80">📷</button>
            )}
          </div>

          {/* Screen Content */}
          <div className="overflow-y-auto scrollbar-hide" style={{ height: isTabScreen ? "calc(100% - 130px)" : "calc(100% - 90px)" }}>
            {renderScreen()}
          </div>

          {/* Bottom Tab Bar */}
          {isTabScreen && (
            <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => navigate(tab.id)}
                  className="flex-1 flex flex-col items-center py-2 gap-0.5 transition-colors"
                  style={{ color: activeTab === tab.id ? "#1E3A5F" : "#94A3B8" }}
                >
                  <span className="text-xl">{tab.icon}</span>
                  <span className="text-xs font-semibold">{tab.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Home indicator */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-24 h-1 bg-gray-600 rounded-full" />
      </div>

      {/* Side Info Panel */}
      <div className="ml-8 text-white max-w-xs hidden lg:block">
        <h2 className="text-3xl font-black mb-2">StockElabed</h2>
        <p className="text-white/70 text-sm mb-6">Complete Warehouse Management System</p>

        <div className="space-y-3">
          {[
            { icon: "📱", title: "React Native App", desc: "Full mobile app with Expo" },
            { icon: "🔧", title: "Express Backend", desc: "REST API with JWT auth" },
            { icon: "🗄️", title: "MySQL Database", desc: "Relational DB with full schema" },
            { icon: "📷", title: "QR/Barcode Scanner", desc: "Camera-based scanning" },
            { icon: "📊", title: "Analytics & Reports", desc: "Charts and export features" },
            { icon: "🔔", title: "Low Stock Alerts", desc: "Push notifications" },
          ].map((f, i) => (
            <div key={i} className="flex items-start gap-3">
              <span className="text-2xl">{f.icon}</span>
              <div>
                <p className="font-bold text-sm">{f.title}</p>
                <p className="text-white/60 text-xs">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 rounded-xl" style={{ backgroundColor: "rgba(255,255,255,0.1)" }}>
          <p className="text-xs font-bold text-yellow-400 mb-2">🔑 Demo Login</p>
          <p className="text-xs text-white/80">Username: <strong>admin</strong></p>
          <p className="text-xs text-white/80">Password: <strong>Admin@123</strong></p>
        </div>
      </div>
    </div>
  );
}
