import { useState } from "react";
import { useStore } from "../context/StoreContext";
import { Plus, Pencil, Trash2, Phone, Mail, MapPin } from "lucide-react";

function emptyForm() {
  return { name: "", contact: "", email: "", address: "" };
}

export default function Suppliers() {
  const { suppliers, products, addSupplier, updateSupplier, deleteSupplier } =
    useStore();

  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm());

  function openAdd() {
    setEditId(null);
    setForm(emptyForm());
    setShowModal(true);
  }

  function openEdit(s) {
    setEditId(s.id);
    setForm({ name: s.name, contact: s.contact, email: s.email, address: s.address });
    setShowModal(true);
  }

  function handleSave(e) {
    e.preventDefault();
    if (editId) {
      updateSupplier(editId, form);
    } else {
      addSupplier(form);
    }
    setShowModal(false);
  }

  function handleDelete(id) {
    if (window.confirm("Bu yetkazuvchini o'chirmoqchimisiz?")) {
      deleteSupplier(id);
    }
  }

  function getProductCount(supplierId) {
    return products.filter((p) => p.supplierId === supplierId).length;
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Yetkazib beruvchilar</h1>
        <button className="btn-primary" onClick={openAdd}>
          <Plus size={16} /> Yangi yetkazuvchi
        </button>
      </div>

      <div className="suppliers-grid">
        {suppliers.map((s) => (
          <div key={s.id} className="supplier-card">
            <div className="supplier-header">
              <div className="supplier-avatar">
                {s.name.charAt(0).toUpperCase()}
              </div>
              <div className="supplier-actions">
                <button className="icon-btn" onClick={() => openEdit(s)}>
                  <Pencil size={15} />
                </button>
                <button
                  className="icon-btn danger"
                  onClick={() => handleDelete(s.id)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
            <h3 className="supplier-name">{s.name}</h3>
            <div className="supplier-info">
              <span><Phone size={13} /> {s.contact}</span>
              <span><Mail size={13} /> {s.email}</span>
              <span><MapPin size={13} /> {s.address}</span>
            </div>
            <div className="supplier-stat">
              <span className="badge badge-blue">
                {getProductCount(s.id)} mahsulot
              </span>
            </div>
          </div>
        ))}
        {suppliers.length === 0 && (
          <p className="text-muted" style={{ gridColumn: "1/-1" }}>
            Hali yetkazuvchi yo'q.
          </p>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">
              {editId ? "Yetkazuvchini tahrirlash" : "Yangi yetkazuvchi"}
            </h2>
            <form onSubmit={handleSave} className="form">
              <div className="form-row">
                <label>Nomi</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="form-row">
                <label>Telefon</label>
                <input
                  value={form.contact}
                  onChange={(e) =>
                    setForm({ ...form, contact: e.target.value })
                  }
                />
              </div>
              <div className="form-row">
                <label>Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                />
              </div>
              <div className="form-row">
                <label>Manzil</label>
                <input
                  value={form.address}
                  onChange={(e) =>
                    setForm({ ...form, address: e.target.value })
                  }
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Bekor qilish
                </button>
                <button type="submit" className="btn-primary">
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
