import { useState } from "react";
import { useStore } from "../context/StoreContext";
import {
  ArrowUpRight, ArrowDownRight,
  Search, SlidersHorizontal, X,
} from "lucide-react";

function today() {
  return new Date().toISOString().slice(0, 10);
}

function emptyFilter() {
  return {
    search: "",
    type: "barchasi",
    supplierId: "",
    dateFrom: "",
    dateTo: "",
    qtyMin: "",
    qtyMax: "",
  };
}

export default function Transactions() {
  const { products, suppliers, transactions, addTransaction } = useStore();

  const [filters, setFilters] = useState(emptyFilter());
  const [showFilters, setShowFilters] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [txType, setTxType] = useState("kirim");
  const [form, setForm] = useState({
    productId: "", quantity: 1, date: today(), note: "", supplierId: "",
  });

  // ─── Filtrlash ────────────────────────────────────────────────────────────
  const filtered = transactions.filter((t) => {
    if (filters.search &&
      !t.productName.toLowerCase().includes(filters.search.toLowerCase()))
      return false;
    if (filters.type !== "barchasi" && t.type !== filters.type)
      return false;
    if (filters.supplierId && t.supplierId !== Number(filters.supplierId))
      return false;
    if (filters.dateFrom && t.date < filters.dateFrom)
      return false;
    if (filters.dateTo && t.date > filters.dateTo)
      return false;
    if (filters.qtyMin !== "" && t.quantity < Number(filters.qtyMin))
      return false;
    if (filters.qtyMax !== "" && t.quantity > Number(filters.qtyMax))
      return false;
    return true;
  });

  const activeFilterCount = Object.entries(filters).filter(([k, v]) => {
    if (k === "search") return v !== "";
    if (k === "type") return v !== "barchasi";
    return v !== "";
  }).length;

  function setF(key, val) {
    setFilters((prev) => ({ ...prev, [key]: val }));
  }

  // ─── Modal ────────────────────────────────────────────────────────────────
  function openModal(type) {
    setTxType(type);
    setForm({
      productId: products[0]?.id || "",
      quantity: 1, date: today(), note: "", supplierId: "",
    });
    setShowModal(true);
  }

  function handleSave(e) {
    e.preventDefault();
    const product = products.find((p) => p.id === Number(form.productId));
    if (!product) return;

    if (txType === "chiqim" && product.quantity < Number(form.quantity)) {
      alert(`Omborda faqat ${product.quantity} ${product.unit} mavjud!`);
      return;
    }

    addTransaction({
      type: txType,
      productId: Number(form.productId),
      productName: product.name,
      quantity: Number(form.quantity),
      date: form.date,
      note: form.note,
      supplierId: form.supplierId ? Number(form.supplierId) : null,
    });
    setShowModal(false);
  }

  // ─── Statistika ───────────────────────────────────────────────────────────
  const totalKirim = filtered.filter((t) => t.type === "kirim")
    .reduce((s, t) => s + t.quantity, 0);
  const totalChiqim = filtered.filter((t) => t.type === "chiqim")
    .reduce((s, t) => s + t.quantity, 0);

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Kirim / Chiqim</h1>
        <div className="header-actions">
          <button className="btn-green" onClick={() => openModal("kirim")}>
            <ArrowUpRight size={16} /> Kirim
          </button>
          <button className="btn-red" onClick={() => openModal("chiqim")}>
            <ArrowDownRight size={16} /> Chiqim
          </button>
        </div>
      </div>

      {/* ─── Filter bar ─── */}
      <div className="filter-bar">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="Mahsulot nomi bo'yicha..."
            value={filters.search}
            onChange={(e) => setF("search", e.target.value)}
          />
          {filters.search && (
            <button className="clear-btn" onClick={() => setF("search", "")}>
              <X size={14} />
            </button>
          )}
        </div>

        <div className="cat-tabs">
          {[
            { key: "barchasi", label: "Barchasi" },
            { key: "kirim", label: "Kirim" },
            { key: "chiqim", label: "Chiqim" },
          ].map(({ key, label }) => (
            <button
              key={key}
              className={`cat-tab ${filters.type === key ? "active" : ""}`}
              onClick={() => setF("type", key)}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          className={`btn-filter ${showFilters ? "active" : ""}`}
          onClick={() => setShowFilters((v) => !v)}
        >
          <SlidersHorizontal size={16} />
          Filtrlar
          {activeFilterCount > 0 && (
            <span className="filter-count">{activeFilterCount}</span>
          )}
        </button>

        {activeFilterCount > 0 && (
          <button className="btn-secondary" onClick={() => setFilters(emptyFilter())}>
            <X size={14} /> Tozalash
          </button>
        )}
      </div>

      {/* ─── Kengaytirilgan filtrlar ─── */}
      {showFilters && (
        <div className="advanced-filters">
          <div className="adv-filter-grid">
            <div className="form-row">
              <label>Yetkazuvchi</label>
              <select value={filters.supplierId}
                onChange={(e) => setF("supplierId", e.target.value)}>
                <option value="">Barchasi</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <label>Sanadan</label>
              <input type="date" value={filters.dateFrom}
                onChange={(e) => setF("dateFrom", e.target.value)} />
            </div>

            <div className="form-row">
              <label>Sanagacha</label>
              <input type="date" value={filters.dateTo}
                onChange={(e) => setF("dateTo", e.target.value)} />
            </div>

            <div className="form-row">
              <label>Miqdor (min)</label>
              <input type="number" min={0} placeholder="0"
                value={filters.qtyMin}
                onChange={(e) => setF("qtyMin", e.target.value)} />
            </div>

            <div className="form-row">
              <label>Miqdor (max)</label>
              <input type="number" min={0} placeholder="∞"
                value={filters.qtyMax}
                onChange={(e) => setF("qtyMax", e.target.value)} />
            </div>
          </div>
        </div>
      )}

      {/* ─── Mini statistika ─── */}
      <div className="tx-summary">
        <span className="text-muted">{filtered.length} ta harakat</span>
        <span className="badge badge-green">
          <ArrowUpRight size={13} /> Kirim: {totalKirim}
        </span>
        <span className="badge badge-red">
          <ArrowDownRight size={13} /> Chiqim: {totalChiqim}
        </span>
      </div>

      {/* ─── Jadval ─── */}
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Turi</th>
              <th>Mahsulot</th>
              <th>Miqdor</th>
              <th>Sana</th>
              <th>Yetkazuvchi</th>
              <th>Izoh</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((tx) => {
              const supplier = suppliers.find((s) => s.id === tx.supplierId);
              return (
                <tr key={tx.id}>
                  <td>
                    <span className={`badge ${tx.type === "kirim" ? "badge-green" : "badge-red"}`}>
                      {tx.type === "kirim"
                        ? <ArrowUpRight size={14} />
                        : <ArrowDownRight size={14} />}
                      {tx.type}
                    </span>
                  </td>
                  <td className="fw-medium">{tx.productName}</td>
                  <td>{tx.quantity}</td>
                  <td>{tx.date}</td>
                  <td className="text-muted">{supplier?.name || "—"}</td>
                  <td className="text-muted">{tx.note || "—"}</td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="empty-row">Harakat topilmadi</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ─── Modal ─── */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className={`modal-title ${txType === "kirim" ? "title-green" : "title-red"}`}>
              {txType === "kirim" ? <ArrowUpRight size={20} /> : <ArrowDownRight size={20} />}
              {txType === "kirim" ? "Kirim qayd etish" : "Chiqim qayd etish"}
            </h2>
            <form onSubmit={handleSave} className="form">
              <div className="form-row">
                <label>Mahsulot</label>
                <select required value={form.productId}
                  onChange={(e) => setForm({ ...form, productId: e.target.value })}>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (qoldiq: {p.quantity} {p.unit})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-row-2">
                <div className="form-row">
                  <label>Miqdor</label>
                  <input type="number" min={1} required value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
                </div>
                <div className="form-row">
                  <label>Sana</label>
                  <input type="date" required value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </div>
              </div>
              {txType === "kirim" && (
                <div className="form-row">
                  <label>Yetkazuvchi</label>
                  <select value={form.supplierId}
                    onChange={(e) => setForm({ ...form, supplierId: e.target.value })}>
                    <option value="">— Tanlang —</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              )}
              <div className="form-row">
                <label>Izoh</label>
                <input type="text" placeholder="Ixtiyoriy..."
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })} />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary"
                  onClick={() => setShowModal(false)}>Bekor qilish</button>
                <button type="submit"
                  className={txType === "kirim" ? "btn-green" : "btn-red"}>
                  Saqlash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
