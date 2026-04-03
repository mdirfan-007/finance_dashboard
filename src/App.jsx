import { useState, useMemo, useCallback } from "react";

// ─── Mock Data ───────────────────────────────────────────────────────────────
const CATEGORIES = ["Food & Dining", "Transport", "Shopping", "Housing", "Healthcare", "Entertainment", "Utilities", "Salary", "Freelance", "Investment"];
const CAT_COLORS = {
  "Food & Dining": "#D85A30",
  "Transport": "#185FA5",
  "Shopping": "#7F77DD",
  "Housing": "#1D9E75",
  "Healthcare": "#E24B4A",
  "Entertainment": "#BA7517",
  "Utilities": "#5F5E5A",
  "Salary": "#3B6D11",
  "Freelance": "#0F6E56",
  "Investment": "#185FA5",
};

const INITIAL_TXN = [
  { id: 1,  date: "2026-04-02", desc: "Whole Foods Market",    category: "Food & Dining",  type: "expense", amount: 84.50 },
  { id: 2,  date: "2026-04-02", desc: "Monthly Salary",        category: "Salary",         type: "income",  amount: 5200.00 },
  { id: 3,  date: "2026-04-01", desc: "Uber ride",             category: "Transport",      type: "expense", amount: 18.75 },
  { id: 4,  date: "2026-03-31", desc: "Netflix",               category: "Entertainment",  type: "expense", amount: 15.99 },
  { id: 5,  date: "2026-03-30", desc: "Freelance project",     category: "Freelance",      type: "income",  amount: 1200.00 },
  { id: 6,  date: "2026-03-29", desc: "Electricity bill",      category: "Utilities",      type: "expense", amount: 92.00 },
  { id: 7,  date: "2026-03-28", desc: "Amazon order",          category: "Shopping",       type: "expense", amount: 136.40 },
  { id: 8,  date: "2026-03-27", desc: "Doctor visit",          category: "Healthcare",     type: "expense", amount: 60.00 },
  { id: 9,  date: "2026-03-26", desc: "Rent payment",          category: "Housing",        type: "expense", amount: 1500.00 },
  { id: 10, date: "2026-03-25", desc: "Dividend income",       category: "Investment",     type: "income",  amount: 340.00 },
  { id: 11, date: "2026-03-24", desc: "Starbucks",             category: "Food & Dining",  type: "expense", amount: 12.80 },
  { id: 12, date: "2026-03-23", desc: "Bus pass",              category: "Transport",      type: "expense", amount: 45.00 },
  { id: 13, date: "2026-03-22", desc: "Zara",                  category: "Shopping",       type: "expense", amount: 89.95 },
  { id: 14, date: "2026-03-20", desc: "Freelance consultation",category: "Freelance",      type: "income",  amount: 600.00 },
  { id: 15, date: "2026-03-18", desc: "Internet bill",         category: "Utilities",      type: "expense", amount: 55.00 },
  { id: 16, date: "2026-03-15", desc: "Monthly Salary",        category: "Salary",         type: "income",  amount: 5200.00 },
  { id: 17, date: "2026-03-12", desc: "Dinner – Nobu",         category: "Food & Dining",  type: "expense", amount: 210.00 },
  { id: 18, date: "2026-03-10", desc: "Pharmacy",              category: "Healthcare",     type: "expense", amount: 38.50 },
  { id: 19, date: "2026-03-08", desc: "Gym membership",        category: "Entertainment",  type: "expense", amount: 40.00 },
  { id: 20, date: "2026-02-28", desc: "Monthly Salary",        category: "Salary",         type: "income",  amount: 5200.00 },
  { id: 21, date: "2026-02-25", desc: "Whole Foods Market",    category: "Food & Dining",  type: "expense", amount: 74.20 },
  { id: 22, date: "2026-02-22", desc: "Rent payment",          category: "Housing",        type: "expense", amount: 1500.00 },
  { id: 23, date: "2026-02-18", desc: "Freelance project",     category: "Freelance",      type: "income",  amount: 800.00 },
  { id: 24, date: "2026-02-15", desc: "Spotify",               category: "Entertainment",  type: "expense", amount: 9.99 },
  { id: 25, date: "2026-02-12", desc: "Electricity bill",      category: "Utilities",      type: "expense", amount: 88.00 },
  { id: 26, date: "2026-02-08", desc: "Nike sneakers",         category: "Shopping",       type: "expense", amount: 145.00 },
  { id: 27, date: "2026-02-05", desc: "Investment return",     category: "Investment",     type: "income",  amount: 420.00 },
  { id: 28, date: "2026-01-31", desc: "Monthly Salary",        category: "Salary",         type: "income",  amount: 5200.00 },
  { id: 29, date: "2026-01-28", desc: "Rent payment",          category: "Housing",        type: "expense", amount: 1500.00 },
  { id: 30, date: "2026-01-20", desc: "Dining out",            category: "Food & Dining",  type: "expense", amount: 95.00 },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────
const fmt = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
const fmtExact = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
const fmtDate = (s) => new Date(s).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

// ─── Inline SVG mini-charts ───────────────────────────────────────────────────
function SparkLine({ data, color = "#185FA5", fill = "rgba(24,95,165,0.12)" }) {
  if (!data.length) return null;
  const W = 120, H = 36, pad = 2;
  const min = Math.min(...data), max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => {
    const x = pad + (i / (data.length - 1)) * (W - pad * 2);
    const y = H - pad - ((v - min) / range) * (H - pad * 2);
    return [x, y];
  });
  const d = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const area = d + ` L${pts[pts.length-1][0].toFixed(1)},${H} L${pts[0][0].toFixed(1)},${H} Z`;
  return (
    <svg width={W} height={H} style={{ overflow: "visible" }}>
      <path d={area} fill={fill} />
      <path d={d} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function BarChart({ data }) {
  if (!data.length) return <p style={{ color: "#888", fontSize: 13 }}>No data</p>;
  const W = 100, barH = 20, gap = 8;
  const max = Math.max(...data.map(d => d.value));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {data.slice(0, 6).map((d, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 12, color: "#888", width: 100, textAlign: "right", flexShrink: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{d.label}</span>
          <div style={{ flex: 1, height: barH, background: "#f0f0ee", borderRadius: 4, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${(d.value / max) * 100}%`, background: CAT_COLORS[d.label] || "#185FA5", borderRadius: 4, transition: "width 0.6s cubic-bezier(.4,0,.2,1)" }} />
          </div>
          <span style={{ fontSize: 12, color: "#444", width: 64, textAlign: "right", fontVariantNumeric: "tabular-nums", flexShrink: 0 }}>{fmt(d.value)}</span>
        </div>
      ))}
    </div>
  );
}

function TrendChart({ months, income, expenses }) {
  const W = 520, H = 140, padL = 44, padB = 24, padT = 12, padR = 16;
  const allVals = [...income, ...expenses];
  const max = Math.max(...allVals, 1);
  const chartW = W - padL - padR, chartH = H - padB - padT;
  const xStep = chartW / (months.length - 1);

  const line = (arr, color, dashed) => {
    const pts = arr.map((v, i) => {
      const x = padL + i * xStep;
      const y = padT + chartH - (v / max) * chartH;
      return [x, y];
    });
    const d = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
    return <path key={color} d={d} fill="none" stroke={color} strokeWidth="2" strokeDasharray={dashed ? "5,3" : undefined} strokeLinejoin="round" strokeLinecap="round" />;
  };

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map(t => ({ val: t * max, y: padT + chartH - t * chartH }));

  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ overflow: "visible", display: "block" }}>
      {yTicks.map(t => (
        <g key={t.y}>
          <line x1={padL} x2={W - padR} y1={t.y} y2={t.y} stroke="#e8e8e4" strokeWidth="0.5" />
          <text x={padL - 6} y={t.y + 4} fontSize="10" fill="#aaa" textAnchor="end">{fmt(t.val)}</text>
        </g>
      ))}
      {line(income, "#3B6D11", false)}
      {line(expenses, "#D85A30", true)}
      {months.map((m, i) => (
        <text key={i} x={padL + i * xStep} y={H - 4} fontSize="10" fill="#aaa" textAnchor="middle">{m}</text>
      ))}
      <g>
        <rect x={W - 130} y={4} width={10} height={10} rx="2" fill="#3B6D11" />
        <text x={W - 117} y={13} fontSize="10" fill="#666">Income</text>
        <rect x={W - 70} y={4} width={10} height={10} rx="2" fill="#D85A30" />
        <text x={W - 57} y={13} fontSize="10" fill="#666">Expenses</text>
      </g>
    </svg>
  );
}

// ─── Donut chart ──────────────────────────────────────────────────────────────
function DonutChart({ data }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  let angle = -Math.PI / 2;
  const R = 60, cx = 80, cy = 80;
  const slices = data.slice(0, 6).map(d => {
    const sweep = (d.value / total) * 2 * Math.PI;
    const x1 = cx + R * Math.cos(angle), y1 = cy + R * Math.sin(angle);
    angle += sweep;
    const x2 = cx + R * Math.cos(angle), y2 = cy + R * Math.sin(angle);
    const large = sweep > Math.PI ? 1 : 0;
    return { ...d, path: `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${R} ${R} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z` };
  });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      <svg width={160} height={160}>
        {slices.map((s, i) => (
          <path key={i} d={s.path} fill={CAT_COLORS[s.label] || "#888"} stroke="white" strokeWidth="2" />
        ))}
        <circle cx={cx} cy={cy} r={36} fill="white" />
        <text x={cx} y={cy - 5} textAnchor="middle" fontSize="11" fill="#888">Total</text>
        <text x={cx} y={cy + 12} textAnchor="middle" fontSize="13" fontWeight="500" fill="#222">{fmt(total)}</text>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {slices.map((s, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: CAT_COLORS[s.label] || "#888", flexShrink: 0 }} />
            <span style={{ fontSize: 12, color: "#666" }}>{s.label}</span>
            <span style={{ fontSize: 12, color: "#333", marginLeft: "auto", fontVariantNumeric: "tabular-nums", paddingLeft: 12 }}>{Math.round(s.value / total * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [transactions, setTransactions] = useState(INITIAL_TXN);
  const [role, setRole] = useState("viewer"); // viewer | admin
  const [activeTab, setActiveTab] = useState("dashboard"); // dashboard | transactions | insights
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterCat, setFilterCat] = useState("all");
  const [sortField, setSortField] = useState("date");
  const [sortDir, setSortDir] = useState("desc");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editTxn, setEditTxn] = useState(null);
  const [newTxn, setNewTxn] = useState({ date: "", desc: "", category: CATEGORIES[0], type: "expense", amount: "" });

  // ─── Derived stats ─────────────────────────────────────────────────────────
  const totalIncome = useMemo(() => transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0), [transactions]);
  const totalExpenses = useMemo(() => transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0), [transactions]);
  const balance = totalIncome - totalExpenses;

  const spendByCategory = useMemo(() => {
    const map = {};
    transactions.filter(t => t.type === "expense").forEach(t => { map[t.category] = (map[t.category] || 0) + t.amount; });
    return Object.entries(map).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
  }, [transactions]);

  const monthlyData = useMemo(() => {
    const months = ["Jan", "Feb", "Mar", "Apr"];
    const monthNums = ["2026-01", "2026-02", "2026-03", "2026-04"];
    const income = monthNums.map(m => transactions.filter(t => t.date.startsWith(m) && t.type === "income").reduce((s, t) => s + t.amount, 0));
    const expenses = monthNums.map(m => transactions.filter(t => t.date.startsWith(m) && t.type === "expense").reduce((s, t) => s + t.amount, 0));
    return { months, income, expenses };
  }, [transactions]);

  // Sparkline: daily running balance for last 30 days
  const balanceSparkline = useMemo(() => {
    const sorted = [...transactions].sort((a, b) => a.date.localeCompare(b.date));
    let running = 0;
    return sorted.map(t => { running += t.type === "income" ? t.amount : -t.amount; return running; });
  }, [transactions]);

  // ─── Filtered / sorted transactions ───────────────────────────────────────
  const filtered = useMemo(() => {
    let list = [...transactions];
    if (filterType !== "all") list = list.filter(t => t.type === filterType);
    if (filterCat !== "all") list = list.filter(t => t.category === filterCat);
    if (search) list = list.filter(t => t.desc.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase()));
    list.sort((a, b) => {
      let av = a[sortField], bv = b[sortField];
      if (sortField === "amount") { av = a.amount; bv = b.amount; }
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [transactions, filterType, filterCat, search, sortField, sortDir]);

  // ─── Insights ─────────────────────────────────────────────────────────────
  const insights = useMemo(() => {
    const topCat = spendByCategory[0];
    const { months, income, expenses } = monthlyData;
    const lastIdx = months.length - 1;
    const prevIdx = lastIdx - 1;
    const incDiff = income[lastIdx] - income[prevIdx];
    const expDiff = expenses[lastIdx] - expenses[prevIdx];
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome * 100) : 0;
    const avgExpPerMonth = expenses.filter(e => e > 0).reduce((s, v) => s + v, 0) / (expenses.filter(e => e > 0).length || 1);
    return { topCat, incDiff, expDiff, savingsRate, avgExpPerMonth, months, income, expenses, lastIdx, prevIdx };
  }, [spendByCategory, monthlyData, totalIncome, totalExpenses]);

  // ─── Admin actions ─────────────────────────────────────────────────────────
  const handleAddTxn = useCallback(() => {
    if (!newTxn.date || !newTxn.desc || !newTxn.amount) return;
    const t = { ...newTxn, id: Date.now(), amount: parseFloat(newTxn.amount) };
    setTransactions(prev => [t, ...prev]);
    setNewTxn({ date: "", desc: "", category: CATEGORIES[0], type: "expense", amount: "" });
    setShowAddModal(false);
  }, [newTxn]);

  const handleEdit = useCallback((txn) => setEditTxn({ ...txn }), []);
  const handleSaveEdit = useCallback(() => {
    setTransactions(prev => prev.map(t => t.id === editTxn.id ? { ...editTxn, amount: parseFloat(editTxn.amount) } : t));
    setEditTxn(null);
  }, [editTxn]);
  const handleDelete = useCallback((id) => setTransactions(prev => prev.filter(t => t.id !== id)), []);

  const toggleSort = (field) => {
    if (sortField === field) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDir("desc"); }
  };

  // ─── Styles ────────────────────────────────────────────────────────────────
  const s = {
    app: { fontFamily: "'DM Sans', 'Segoe UI', sans-serif", background: "#f7f6f2", minHeight: "100vh", color: "#1a1a18" },
    sidebar: { width: 220, background: "#1a1a18", minHeight: "100vh", display: "flex", flexDirection: "column", padding: "28px 0", position: "fixed", top: 0, left: 0, zIndex: 10 },
    logo: { padding: "0 24px 28px", borderBottom: "0.5px solid #333" },
    logoText: { fontSize: 18, fontWeight: 600, color: "#f7f6f2", letterSpacing: "-0.02em", margin: 0 },
    logoSub: { fontSize: 11, color: "#666", margin: "4px 0 0" },
    nav: { padding: "20px 12px", flex: 1 },
    navItem: (active) => ({ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: active ? 500 : 400, color: active ? "#f7f6f2" : "#888", background: active ? "#2d2d2a" : "transparent", border: "none", width: "100%", textAlign: "left", marginBottom: 4, transition: "all 0.15s" }),
    roleBox: { padding: "16px 20px", margin: "0 12px 12px", background: "#2d2d2a", borderRadius: 10 },
    roleLabel: { fontSize: 11, color: "#666", marginBottom: 6 },
    roleSelect: { width: "100%", background: "#3d3d3a", border: "none", color: "#f7f6f2", fontSize: 13, padding: "6px 10px", borderRadius: 6, cursor: "pointer" },
    main: { marginLeft: 220, padding: "32px 36px", minHeight: "100vh" },
    pageHeader: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 },
    h1: { fontSize: 24, fontWeight: 600, margin: 0, letterSpacing: "-0.02em" },
    sub: { fontSize: 13, color: "#888", marginTop: 4 },
    grid3: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 },
    card: { background: "#fff", borderRadius: 14, padding: "20px 22px", border: "0.5px solid #e8e8e4" },
    cardAccent: (color) => ({ background: color, borderRadius: 14, padding: "20px 22px" }),
    metricLabel: { fontSize: 12, color: "#888", fontWeight: 400, margin: "0 0 10px", textTransform: "uppercase", letterSpacing: "0.05em" },
    metricValue: { fontSize: 28, fontWeight: 600, margin: 0, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" },
    metricDelta: (pos) => ({ fontSize: 12, color: pos ? "#3B6D11" : "#993C1D", marginTop: 4 }),
    grid2: { display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 16, marginBottom: 24 },
    cardTitle: { fontSize: 13, fontWeight: 500, color: "#666", textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 16px" },
    btn: (variant) => ({
      padding: variant === "sm" ? "6px 14px" : "9px 18px",
      borderRadius: 8,
      fontSize: variant === "sm" ? 12 : 13,
      fontWeight: 500,
      cursor: "pointer",
      border: variant === "outline" ? "0.5px solid #ddd" : "none",
      background: variant === "primary" ? "#1a1a18" : variant === "outline" ? "transparent" : variant === "danger" ? "#fee" : "#f0f0ee",
      color: variant === "primary" ? "#f7f6f2" : variant === "danger" ? "#c0392b" : "#333",
      transition: "all 0.15s",
    }),
    input: { padding: "8px 12px", borderRadius: 8, border: "0.5px solid #ddd", fontSize: 13, background: "#fff", color: "#1a1a18", outline: "none", width: "100%" },
    select: { padding: "8px 12px", borderRadius: 8, border: "0.5px solid #ddd", fontSize: 13, background: "#fff", color: "#1a1a18", cursor: "pointer" },
    table: { width: "100%", borderCollapse: "collapse" },
    th: { fontSize: 11, color: "#888", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", padding: "0 12px 10px", textAlign: "left", borderBottom: "0.5px solid #e8e8e4", cursor: "pointer", whiteSpace: "nowrap" },
    td: { fontSize: 13, padding: "12px", borderBottom: "0.5px solid #f0f0ee", verticalAlign: "middle" },
    badge: (type) => ({ display: "inline-block", fontSize: 11, fontWeight: 500, padding: "3px 9px", borderRadius: 20, background: type === "income" ? "#EAF3DE" : "#FAECE7", color: type === "income" ? "#3B6D11" : "#993C1D" }),
    modal: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 },
    modalBox: { background: "#fff", borderRadius: 16, padding: 28, width: 400, boxShadow: "0 20px 60px rgba(0,0,0,0.15)" },
    insightCard: (color) => ({ background: color, borderRadius: 14, padding: "20px 22px", border: "0.5px solid #e8e8e4" }),
  };

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "▦" },
    { id: "transactions", label: "Transactions", icon: "≡" },
    { id: "insights", label: "Insights", icon: "◎" },
  ];

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div style={s.app}>
      {/* Sidebar */}
      <aside style={s.sidebar}>
        <div style={s.logo}>
          <p style={s.logoText}>Ledger</p>
          <p style={s.logoSub}>Personal Finance</p>
        </div>
        <nav style={s.nav}>
          {navItems.map(item => (
            <button key={item.id} style={s.navItem(activeTab === item.id)} onClick={() => setActiveTab(item.id)}>
              <span style={{ fontSize: 16 }}>{item.icon}</span> {item.label}
            </button>
          ))}
        </nav>
        <div style={s.roleBox}>
          <p style={{ ...s.roleLabel, margin: "0 0 6px" }}>Signed in as</p>
          <select style={s.roleSelect} value={role} onChange={e => setRole(e.target.value)}>
            <option value="viewer">👁 Viewer</option>
            <option value="admin">🔑 Admin</option>
          </select>
          <p style={{ fontSize: 11, color: "#555", margin: "8px 0 0" }}>
            {role === "admin" ? "Can add & edit transactions" : "Read-only access"}
          </p>
        </div>
      </aside>

      {/* Main */}
      <main style={s.main}>

        {/* ── Dashboard ── */}
        {activeTab === "dashboard" && (
          <>
            <div style={s.pageHeader}>
              <div>
                <h1 style={s.h1}>Good morning</h1>
                <p style={{ ...s.sub, margin: "4px 0 0" }}>Here's your financial snapshot for April 2026</p>
              </div>
              {role === "admin" && (
                <button style={s.btn("primary")} onClick={() => setShowAddModal(true)}>+ Add Transaction</button>
              )}
            </div>

            {/* Summary cards */}
            <div style={s.grid3}>
              <div style={s.cardAccent("#1a1a18")}>
                <p style={{ ...s.metricLabel, color: "#888" }}>Net Balance</p>
                <p style={{ ...s.metricValue, color: "#f7f6f2" }}>{fmt(balance)}</p>
                <div style={{ marginTop: 12 }}>
                  <SparkLine data={balanceSparkline} color="#97C459" fill="rgba(151,196,89,0.2)" />
                </div>
              </div>
              <div style={s.card}>
                <p style={s.metricLabel}>Total Income</p>
                <p style={{ ...s.metricValue, color: "#3B6D11" }}>{fmt(totalIncome)}</p>
                <p style={s.metricDelta(true)}>↑ {transactions.filter(t => t.type === "income").length} transactions</p>
              </div>
              <div style={s.card}>
                <p style={s.metricLabel}>Total Expenses</p>
                <p style={{ ...s.metricValue, color: "#D85A30" }}>{fmt(totalExpenses)}</p>
                <p style={s.metricDelta(false)}>↓ {transactions.filter(t => t.type === "expense").length} transactions</p>
              </div>
            </div>

            {/* Charts row */}
            <div style={s.grid2}>
              <div style={s.card}>
                <p style={s.cardTitle}>Balance Trend · Monthly</p>
                <TrendChart {...monthlyData} />
              </div>
              <div style={s.card}>
                <p style={s.cardTitle}>Spending Breakdown</p>
                <DonutChart data={spendByCategory} />
              </div>
            </div>

            {/* Recent transactions */}
            <div style={s.card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <p style={{ ...s.cardTitle, margin: 0 }}>Recent Transactions</p>
                <button style={s.btn("outline")} onClick={() => setActiveTab("transactions")}>View all →</button>
              </div>
              {transactions.slice(0, 6).length === 0
                ? <p style={{ color: "#aaa", fontSize: 13, textAlign: "center", padding: "24px 0" }}>No transactions yet</p>
                : (
                  <table style={s.table}>
                    <thead>
                      <tr>
                        <th style={s.th}>Description</th>
                        <th style={s.th}>Category</th>
                        <th style={s.th}>Date</th>
                        <th style={{ ...s.th, textAlign: "right" }}>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.slice(0, 6).map(t => (
                        <tr key={t.id}>
                          <td style={s.td}>
                            <span style={{ fontWeight: 500 }}>{t.desc}</span>
                            <span style={{ marginLeft: 8 }}><span style={s.badge(t.type)}>{t.type}</span></span>
                          </td>
                          <td style={{ ...s.td, color: "#666" }}>{t.category}</td>
                          <td style={{ ...s.td, color: "#888" }}>{fmtDate(t.date)}</td>
                          <td style={{ ...s.td, textAlign: "right", fontWeight: 500, color: t.type === "income" ? "#3B6D11" : "#D85A30", fontVariantNumeric: "tabular-nums" }}>
                            {t.type === "income" ? "+" : "-"}{fmtExact(t.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
            </div>
          </>
        )}

        {/* ── Transactions ── */}
        {activeTab === "transactions" && (
          <>
            <div style={s.pageHeader}>
              <div>
                <h1 style={s.h1}>Transactions</h1>
                <p style={{ ...s.sub, margin: "4px 0 0" }}>{filtered.length} of {transactions.length} records</p>
              </div>
              {role === "admin" && (
                <button style={s.btn("primary")} onClick={() => setShowAddModal(true)}>+ Add Transaction</button>
              )}
            </div>

            {/* Filters */}
            <div style={{ ...s.card, marginBottom: 16, display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
              <input style={{ ...s.input, width: 220 }} placeholder="Search description or category…" value={search} onChange={e => setSearch(e.target.value)} />
              <select style={s.select} value={filterType} onChange={e => setFilterType(e.target.value)}>
                <option value="all">All types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
              <select style={s.select} value={filterCat} onChange={e => setFilterCat(e.target.value)}>
                <option value="all">All categories</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              {(search || filterType !== "all" || filterCat !== "all") && (
                <button style={s.btn("outline")} onClick={() => { setSearch(""); setFilterType("all"); setFilterCat("all"); }}>Clear filters</button>
              )}
            </div>

            <div style={s.card}>
              {filtered.length === 0
                ? <p style={{ color: "#aaa", fontSize: 13, textAlign: "center", padding: "40px 0" }}>No transactions match your filters</p>
                : (
                  <table style={s.table}>
                    <thead>
                      <tr>
                        <th style={s.th} onClick={() => toggleSort("date")}>Date {sortField === "date" ? (sortDir === "desc" ? "↓" : "↑") : ""}</th>
                        <th style={s.th} onClick={() => toggleSort("desc")}>Description {sortField === "desc" ? (sortDir === "desc" ? "↓" : "↑") : ""}</th>
                        <th style={s.th}>Category</th>
                        <th style={s.th}>Type</th>
                        <th style={{ ...s.th, textAlign: "right" }} onClick={() => toggleSort("amount")}>Amount {sortField === "amount" ? (sortDir === "desc" ? "↓" : "↑") : ""}</th>
                        {role === "admin" && <th style={s.th}>Actions</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map(t => (
                        <tr key={t.id} style={{ background: "transparent" }}>
                          <td style={{ ...s.td, color: "#888", whiteSpace: "nowrap" }}>{fmtDate(t.date)}</td>
                          <td style={{ ...s.td, fontWeight: 500 }}>{t.desc}</td>
                          <td style={{ ...s.td }}>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12 }}>
                              <span style={{ width: 8, height: 8, borderRadius: "50%", background: CAT_COLORS[t.category] || "#888" }} />
                              {t.category}
                            </span>
                          </td>
                          <td style={s.td}><span style={s.badge(t.type)}>{t.type}</span></td>
                          <td style={{ ...s.td, textAlign: "right", fontWeight: 600, color: t.type === "income" ? "#3B6D11" : "#D85A30", fontVariantNumeric: "tabular-nums" }}>
                            {t.type === "income" ? "+" : "-"}{fmtExact(t.amount)}
                          </td>
                          {role === "admin" && (
                            <td style={s.td}>
                              <div style={{ display: "flex", gap: 6 }}>
                                <button style={s.btn("sm")} onClick={() => handleEdit(t)}>Edit</button>
                                <button style={s.btn("danger")} onClick={() => handleDelete(t.id)}>Del</button>
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
            </div>
          </>
        )}

        {/* ── Insights ── */}
        {activeTab === "insights" && (
          <>
            <div style={s.pageHeader}>
              <div>
                <h1 style={s.h1}>Insights</h1>
                <p style={{ ...s.sub, margin: "4px 0 0" }}>Observations from your spending patterns</p>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
              <div style={s.insightCard("#EAF3DE")}>
                <p style={{ fontSize: 12, color: "#3B6D11", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 8px" }}>Savings rate</p>
                <p style={{ fontSize: 36, fontWeight: 700, color: "#3B6D11", margin: "0 0 4px", letterSpacing: "-0.03em" }}>{Math.round(insights.savingsRate)}%</p>
                <p style={{ fontSize: 13, color: "#639922", margin: 0 }}>
                  {insights.savingsRate >= 20 ? "Great! You're saving a healthy chunk." : insights.savingsRate >= 10 ? "Decent — aim for 20%+" : "Consider reducing expenses"}
                </p>
              </div>

              <div style={s.insightCard("#FAECE7")}>
                <p style={{ fontSize: 12, color: "#993C1D", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 8px" }}>Top spending category</p>
                <p style={{ fontSize: 28, fontWeight: 700, color: "#D85A30", margin: "0 0 4px", letterSpacing: "-0.02em" }}>
                  {insights.topCat?.label || "—"}
                </p>
                <p style={{ fontSize: 13, color: "#993C1D", margin: 0 }}>
                  {insights.topCat ? `${fmtExact(insights.topCat.value)} spent across all time` : "No expense data"}
                </p>
              </div>

              <div style={s.insightCard("#E6F1FB")}>
                <p style={{ fontSize: 12, color: "#185FA5", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 8px" }}>Month-over-month expenses</p>
                <p style={{ fontSize: 28, fontWeight: 700, color: insights.expDiff > 0 ? "#D85A30" : "#3B6D11", margin: "0 0 4px", letterSpacing: "-0.02em" }}>
                  {insights.expDiff > 0 ? "+" : ""}{fmtExact(insights.expDiff)}
                </p>
                <p style={{ fontSize: 13, color: "#185FA5", margin: 0 }}>
                  {insights.expDiff > 0 ? `Spent more in ${insights.months[insights.lastIdx]} than ${insights.months[insights.prevIdx]}` : `Spent less — good job!`}
                </p>
              </div>

              <div style={s.insightCard("#f7f6f2")}>
                <p style={{ fontSize: 12, color: "#666", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 8px" }}>Avg monthly expenses</p>
                <p style={{ fontSize: 28, fontWeight: 700, color: "#1a1a18", margin: "0 0 4px", letterSpacing: "-0.02em" }}>
                  {fmtExact(insights.avgExpPerMonth)}
                </p>
                <p style={{ fontSize: 13, color: "#888", margin: 0 }}>Based on months with recorded data</p>
              </div>
            </div>

            <div style={s.card}>
              <p style={s.cardTitle}>Spending by category</p>
              <BarChart data={spendByCategory} />
            </div>

            <div style={{ ...s.card, marginTop: 16 }}>
              <p style={s.cardTitle}>Monthly income vs expenses</p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
                {insights.months.map((m, i) => (
                  <div key={m} style={{ background: "#f7f6f2", borderRadius: 10, padding: "14px 16px" }}>
                    <p style={{ fontSize: 12, color: "#888", margin: "0 0 8px", fontWeight: 500 }}>{m}</p>
                    <p style={{ fontSize: 13, color: "#3B6D11", margin: "0 0 4px", fontVariantNumeric: "tabular-nums" }}>↑ {fmt(insights.income[i])}</p>
                    <p style={{ fontSize: 13, color: "#D85A30", margin: 0, fontVariantNumeric: "tabular-nums" }}>↓ {fmt(insights.expenses[i])}</p>
                    <div style={{ marginTop: 8, height: 3, borderRadius: 2, background: "#e0e0dc" }}>
                      <div style={{ height: "100%", borderRadius: 2, background: insights.income[i] >= insights.expenses[i] ? "#3B6D11" : "#D85A30", width: `${Math.min(100, insights.income[i] > 0 ? (insights.income[i] - insights.expenses[i]) / insights.income[i] * 100 + 50 : 0)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </main>

      {/* ── Add Modal ── */}
      {showAddModal && (
        <div style={s.modal} onClick={() => setShowAddModal(false)}>
          <div style={s.modalBox} onClick={e => e.stopPropagation()}>
            <h2 style={{ fontSize: 18, fontWeight: 600, margin: "0 0 20px", letterSpacing: "-0.02em" }}>Add Transaction</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <input style={s.input} type="date" value={newTxn.date} onChange={e => setNewTxn(p => ({ ...p, date: e.target.value }))} />
              <input style={s.input} placeholder="Description" value={newTxn.desc} onChange={e => setNewTxn(p => ({ ...p, desc: e.target.value }))} />
              <select style={s.input} value={newTxn.category} onChange={e => setNewTxn(p => ({ ...p, category: e.target.value }))}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
              <select style={s.input} value={newTxn.type} onChange={e => setNewTxn(p => ({ ...p, type: e.target.value }))}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
              <input style={s.input} type="number" placeholder="Amount (e.g. 49.99)" value={newTxn.amount} onChange={e => setNewTxn(p => ({ ...p, amount: e.target.value }))} />
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 20, justifyContent: "flex-end" }}>
              <button style={s.btn("outline")} onClick={() => setShowAddModal(false)}>Cancel</button>
              <button style={s.btn("primary")} onClick={handleAddTxn}>Add</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Edit Modal ── */}
      {editTxn && (
        <div style={s.modal} onClick={() => setEditTxn(null)}>
          <div style={s.modalBox} onClick={e => e.stopPropagation()}>
            <h2 style={{ fontSize: 18, fontWeight: 600, margin: "0 0 20px", letterSpacing: "-0.02em" }}>Edit Transaction</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <input style={s.input} type="date" value={editTxn.date} onChange={e => setEditTxn(p => ({ ...p, date: e.target.value }))} />
              <input style={s.input} placeholder="Description" value={editTxn.desc} onChange={e => setEditTxn(p => ({ ...p, desc: e.target.value }))} />
              <select style={s.input} value={editTxn.category} onChange={e => setEditTxn(p => ({ ...p, category: e.target.value }))}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
              <select style={s.input} value={editTxn.type} onChange={e => setEditTxn(p => ({ ...p, type: e.target.value }))}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
              <input style={s.input} type="number" value={editTxn.amount} onChange={e => setEditTxn(p => ({ ...p, amount: e.target.value }))} />
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 20, justifyContent: "flex-end" }}>
              <button style={s.btn("outline")} onClick={() => setEditTxn(null)}>Cancel</button>
              <button style={s.btn("primary")} onClick={handleSaveEdit}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}