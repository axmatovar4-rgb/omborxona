import { useStore } from "../context/StoreContext";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
];

function formatMoney(n) {
  return n.toLocaleString("uz-UZ") + " so'm";
}

export default function Reports() {
  const { products, transactions } = useStore();

  // Kategoriya bo'yicha qoldiq
  const byCategory = products.reduce((acc, p) => {
    const existing = acc.find((a) => a.name === p.category);
    if (existing) {
      existing.qoldiq += p.quantity;
      existing.qiymat += p.quantity * p.price;
    } else {
      acc.push({
        name: p.category,
        qoldiq: p.quantity,
        qiymat: p.quantity * p.price,
      });
    }
    return acc;
  }, []);

  // Oxirgi 7 kun: kirim va chiqim
  const today = new Date();
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - i));
    return d.toISOString().slice(0, 10);
  });

  const dailyData = last7.map((date) => {
    const kirim = transactions
      .filter((t) => t.type === "kirim" && t.date === date)
      .reduce((s, t) => s + t.quantity, 0);
    const chiqim = transactions
      .filter((t) => t.type === "chiqim" && t.date === date)
      .reduce((s, t) => s + t.quantity, 0);
    return { date: date.slice(5), kirim, chiqim };
  });

  // Top 5 mahsulot (qiymat bo'yicha)
  const top5 = [...products]
    .sort((a, b) => b.quantity * b.price - a.quantity * a.price)
    .slice(0, 5)
    .map((p) => ({ name: p.name, qiymat: p.quantity * p.price }));

  const totalValue = products.reduce((s, p) => s + p.quantity * p.price, 0);
  const totalIn = transactions
    .filter((t) => t.type === "kirim")
    .reduce((s, t) => s + t.quantity, 0);
  const totalOut = transactions
    .filter((t) => t.type === "chiqim")
    .reduce((s, t) => s + t.quantity, 0);

  return (
    <div className="page">
      <h1 className="page-title">Hisobotlar</h1>

      {/* Summary */}
      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <p className="stat-label">Ombor umumiy qiymati</p>
            <p className="stat-value">{formatMoney(totalValue)}</p>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <p className="stat-label">Jami kirim (dona/kg)</p>
            <p className="stat-value">{totalIn.toLocaleString()}</p>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <p className="stat-label">Jami chiqim (dona/kg)</p>
            <p className="stat-value">{totalOut.toLocaleString()}</p>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <p className="stat-label">Jami harakatlar</p>
            <p className="stat-value">{transactions.length} ta</p>
          </div>
        </div>
      </div>

      <div className="reports-grid">
        {/* Kunlik kirim/chiqim grafigi */}
        <div className="card">
          <h2 className="card-title">Oxirgi 7 kun — Kirim / Chiqim</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="kirim" name="Kirim" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="chiqim" name="Chiqim" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Kategoriya pie chart */}
        <div className="card">
          <h2 className="card-title">Kategoriya bo'yicha qoldiq</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={byCategory}
                dataKey="qoldiq"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
              >
                {byCategory.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => `${v} birlik`} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Top 5 mahsulot */}
        <div className="card">
          <h2 className="card-title">Top 5 mahsulot (qiymat)</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={top5} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
              <YAxis dataKey="name" type="category" width={130} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => formatMoney(v)} />
              <Bar dataKey="qiymat" name="Qiymat" fill="#3b82f6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Kategoriya qiymatlari jadvali */}
        <div className="card">
          <h2 className="card-title">Kategoriya jadvali</h2>
          <table className="table">
            <thead>
              <tr>
                <th>Kategoriya</th>
                <th>Jami qoldiq</th>
                <th>Qiymat</th>
              </tr>
            </thead>
            <tbody>
              {byCategory.map((c) => (
                <tr key={c.name}>
                  <td>
                    <span className="badge badge-blue">{c.name}</span>
                  </td>
                  <td>{c.qoldiq}</td>
                  <td>{formatMoney(c.qiymat)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
