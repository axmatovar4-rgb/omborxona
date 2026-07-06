import { useStore } from "../context/StoreContext";
import {
  Package,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";

function formatMoney(n) {
  return n.toLocaleString("uz-UZ") + " so'm";
}

export default function Dashboard() {
  const { products, transactions, lowStockProducts, totalValue } = useStore();

  const today = new Date().toISOString().slice(0, 10);
  const todayIn = transactions.filter(
    (t) => t.type === "kirim" && t.date === today
  ).length;
  const todayOut = transactions.filter(
    (t) => t.type === "chiqim" && t.date === today
  ).length;

  const recentTx = transactions.slice(0, 7);

  return (
    <div className="page">
      <h1 className="page-title">Bosh sahifa</h1>

      {/* Stat cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">
            <Package size={24} />
          </div>
          <div>
            <p className="stat-label">Jami mahsulotlar</p>
            <p className="stat-value">{products.length} tur</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="stat-label">Ombor qiymati</p>
            <p className="stat-value">{formatMoney(totalValue)}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">
            <AlertTriangle size={24} />
          </div>
          <div>
            <p className="stat-label">Kam qolgan</p>
            <p className="stat-value">{lowStockProducts.length} mahsulot</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">
            <TrendingDown size={24} />
          </div>
          <div>
            <p className="stat-label">Bugungi harakatlar</p>
            <p className="stat-value">
              {todayIn} kirim / {todayOut} chiqim
            </p>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Oxirgi harakatlar */}
        <div className="card">
          <h2 className="card-title">Oxirgi harakatlar</h2>
          <table className="table">
            <thead>
              <tr>
                <th>Turi</th>
                <th>Mahsulot</th>
                <th>Miqdor</th>
                <th>Sana</th>
                <th>Izoh</th>
              </tr>
            </thead>
            <tbody>
              {recentTx.map((tx) => (
                <tr key={tx.id}>
                  <td>
                    <span className={`badge ${tx.type === "kirim" ? "badge-green" : "badge-red"}`}>
                      {tx.type === "kirim" ? (
                        <ArrowUpRight size={14} />
                      ) : (
                        <ArrowDownRight size={14} />
                      )}
                      {tx.type}
                    </span>
                  </td>
                  <td>{tx.productName}</td>
                  <td>{tx.quantity}</td>
                  <td>{tx.date}</td>
                  <td className="text-muted">{tx.note || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Ogohlantirish */}
        {lowStockProducts.length > 0 && (
          <div className="card">
            <h2 className="card-title warning-title">
              <AlertTriangle size={18} /> Kam qolgan mahsulotlar
            </h2>
            <div className="low-stock-list">
              {lowStockProducts.map((p) => (
                <div key={p.id} className="low-stock-item">
                  <div>
                    <p className="low-stock-name">{p.name}</p>
                    <p className="text-muted">{p.category}</p>
                  </div>
                  <div className="low-stock-qty">
                    <span className="qty-current">{p.quantity} {p.unit}</span>
                    <span className="qty-min">min: {p.minQuantity}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
