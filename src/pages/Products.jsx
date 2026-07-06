import { useState } from "react";
import { useStore } from "../context/StoreContext";
import {
  Plus, Pencil, Trash2, AlertTriangle,
  Search, SlidersHorizontal, X,
} from "lucide-react";

const CATEGORIES = ["Oziq-ovqat", "Kimyo", "Qurilish", "Elektronika", "Kiyim", "Boshqa"];
const UNITS = ["kg", "litr", "dona", "metr", "quti", "paket"];

function emptyForm() {
  return {
    name: "", category: "Oziq-ovqat", unit: "kg",
    quantity: 0, minQuantity: 10, price: 0, supplierId: "",
  };
}

function emptyFilter() {
  return {
    search: "",
    category: "Barchasi",
    supplierId: "",
    priceMin: "",
    priceMax: "",
    qtyMin: "",
    qtyMax: "",
    status: "barchasi", // barchasi | yetarli | kam
  };
}

export default function Products() {
  const { products, suppliers, addProduct, updateProduct, deleteProduct } = useStore();

  const [filters, setFilters] = useState(emptyFilter());
  const [showFilters, setShowFilters] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm());

  // ─── Filtrlash ────────────────────────────────────────────────────────────
  const filtered = products.filter((p) => {
    if (filters.search && !p.name.toLowerCase().includes(filters.search.toLowerCase()))
      return false;
    if (filters.category !== "Barchasi" && p.category !== filters.category)
      return false;
    if (filters.supplierId && p.supplierId !== Number(filters.supplierId))
      return false;
    if (filters.priceMin !== "" && p.price < Number(filters.priceMin))
      return false;
    if (filters.priceMax !== "" && p.price > Number(filters.priceMax))
      return false;
    if (filters.qtyMin !== "" && p.quantity < Number(filters.qtyMin))
      return false;
    if (filters.qtyMax !== "" && p.quantity > Number(filters.qtyMax))
      return false;
    if (filters.status === "kam" && p.quantity > p.minQuantity)
      return false;
    if (filters.status === "yetarli" && p.quantity <= p.minQuantity)
      return false;
    return true;
  });

  const activeFilterCount = Object.entries(filters).filter(([k, v]) => {
    if (k === "search") return v !== "";
    if (k === "category") return v !== "Barchasi";
    if (k === "status") return v !== "barchasi";
    return v !== "";
  }).length;

  function setF(key, val) {
    setFilters((prev) => ({ ...prev, [key]: val }));
  }

  function clearFilters() {
    setFilters(emptyFilter());
  }

  // ─── Modal ────────────────────────────────────────────────────────────────
  function openAdd() {
    setEditId(null);
    setForm(emptyForm());
    setShowModal(true);
  }

  function openEdit(p) {
    setEditId(p.id);
    setForm({
      name: p.name, category: p.category, unit: p.unit,
      quantity: p.quantity, minQuantity: p.minQuantity,
      price: p.price, supplierId: p.supplierId || "",
    });
    setShowModal(true);
  }

  function handleSave(e) {
    e.preventDefault();
    const data = {
      ...form,
      quantity: Number(form.quantity),
      minQuantity: Number(form.minQuantity),
      price: Number(form.price),
      supplierId: form.supplierId ? Number(form.supplierId) : null,
    };
    editId ? updateProduct(editId, data) : addProduct(data);
    setShowModal(false);
  }

  function handleDelete(id) {
    if (window.confirm("Bu mahsulotni o'chirmoqchimisiz?")) deleteProduct(id);
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Mahsulotlar</h1>
        <button className="btn-primary" onClick={openAdd}>
          <Plus size={16} /> Yangi mahsulot
        </button>
      </div>

      {/* ─── Filter bar ─── */}
      <div className="filter-bar">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="Nomi bo'yicha qidirish..."
            value={filters.search}
            onChange={(e) => setF("search", e.target.value)}
          />
          {filters.search && (
            <button className="clear-btn" onClick={() => setF("search", "")}>
              <X size={14} />
            </button>
          )}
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
          <button className="btn-secondary" onClick={clearFilters}>
            <X size={14} /> Tozalash
          </button>
        )}
      </div>

      {/* ─── Kengaytirilgan filtrlar paneli ─── */}
      {showFilters && (
        <div className="advanced-filters">
          <div className="adv-filter-grid">
            <div className="form-row">
              <label>Kategoriya</label>
              <select value={filters.category} onChange={(e) => setF("category", e.target.value)}>
                <option value="Barchasi">Barchasi</option>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>

            <div className="form-row">
              <label>Yetkazuvchi</label>
              <select value={filters.supplierId} onChange={(e) => setF("supplierId", e.target.value)}>
                <option value="">Barchasi</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <label>Holat</label>
              <select value={filters.status} onChange={(e) => setF("status", e.target.value)}>
                <option value="barchasi">Barchasi</option>
                <option value="yetarli">Yetarli</option>
                <option value="kam">Kam qolgan</option>
              </select>
            </div>

            <div className="form-row">
              <label>Narx (min)</label>
              <input
                type="number" min={0} placeholder="0"
                value={filters.priceMin}
                onChange={(e) => setF("priceMin", e.target.value)}
              />
            </div>

            <div className="form-row">
              <label>Narx (max)</label>
              <input
                type="number" min={0} placeholder="∞"
                value={filters.priceMax}
                onChange={(e) => setF("priceMax", e.target.value)}
              />
            </div>

            <div className="form-row">
              <label>Miqdor (min)</label>
              <input
                type="number" min={0} placeholder="0"
                value={filters.qtyMin}
                onChange={(e) => setF("qtyMin", e.target.value)}
              />
            </div>

            <div className="form-row">
              <label>Miqdor (max)</label>
              <input
                type="number" min={0} placeholder="∞"
                value={filters.qtyMax}
                onChange={(e) => setF("qtyMax", e.target.value)}
              />
            </div>
          </div>
        </div>
      )}

      {/* ─── Natija ─── */}
      <div className="result-info">
        <span className="text-muted">{filtered.length} ta mahsulot topildi</span>
      </div>

      {/* ─── Jadval ─── */}
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Nomi</th>
              <th>Kategoriya</th>
              <th>Qoldiq</th>
              <th>O'lchov</th>
              <th>Narx</th>
              <th>Yetkazuvchi</th>
              <th>Holat</th>
              <th>Amallar</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p, i) => {
              const isLow = p.quantity <= p.minQuantity;
              const supplier = suppliers.find((s) => s.id === p.supplierId);
              return (
                <tr key={p.id} className={isLow ? "row-warning" : ""}>
                  <td className="text-muted">{i + 1}</td>
                  <td className="fw-medium">{p.name}</td>
                  <td><span className="badge badge-blue">{p.category}</span></td>
                  <td>{p.quantity}</td>
                  <td>{p.unit}</td>
                  <td>{p.price.toLocaleString()} so'm</td>
                  <td className="text-muted">{supplier?.name || "—"}</td>
                  <td>
                    {isLow ? (
                      <span className="badge badge-red">
                        <AlertTriangle size={12} /> Kam
                      </span>
                    ) : (
                      <span className="badge badge-green">Yetarli</span>
                    )}
                  </td>
                  <td className="actions">
                    <button className="icon-btn" onClick={() => openEdit(p)}>
                      <Pencil size={16} />
                    </button>
                    <button className="icon-btn danger" onClick={() => handleDelete(p.id)}>
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={9} className="empty-row">Mahsulot topilmadi</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ─── Modal ─── */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">
              {editId ? "Mahsulotni tahrirlash" : "Yangi mahsulot"}
            </h2>
            <form onSubmit={handleSave} className="form">
              <div className="form-row">
                <label>Nomi</label>
                <input required value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-row-2">
                <div className="form-row">
                  <label>Kategoriya</label>
                  <select value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-row">
                  <label>O'lchov birligi</label>
                  <select value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}>
                    {UNITS.map((u) => <option key={u}>{u}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row-2">
                <div className="form-row">
                  <label>Qoldiq miqdori</label>
                  <input type="number" min={0} value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
                </div>
                <div className="form-row">
                  <label>Minimum miqdor</label>
                  <input type="number" min={0} value={form.minQuantity}
                    onChange={(e) => setForm({ ...form, minQuantity: e.target.value })} />
                </div>
              </div>
              <div className="form-row-2">
                <div className="form-row">
                  <label>Narx (so'm)</label>
                  <input type="number" min={0} value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })} />
                </div>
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
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary"
                  onClick={() => setShowModal(false)}>Bekor qilish</button>
                <button type="submit" className="btn-primary">Saqlash</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
