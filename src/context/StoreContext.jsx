import { createContext, useContext, useState, useEffect } from "react";
import {
  initialProducts,
  initialSuppliers,
  initialTransactions,
} from "../data/initialData";

// ─── LocalStorage yordamchi funksiyalar ───────────────────────────────────────
function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() =>
    loadFromStorage("ombor_products", initialProducts)
  );
  const [suppliers, setSuppliers] = useState(() =>
    loadFromStorage("ombor_suppliers", initialSuppliers)
  );
  const [transactions, setTransactions] = useState(() =>
    loadFromStorage("ombor_transactions", initialTransactions)
  );

  // ─── localStorage ga saqlash ───────────────────────────────────────────────
  useEffect(() => { saveToStorage("ombor_products", products); }, [products]);
  useEffect(() => { saveToStorage("ombor_suppliers", suppliers); }, [suppliers]);
  useEffect(() => { saveToStorage("ombor_transactions", transactions); }, [transactions]);

  // ─── Mahsulotlar ──────────────────────────────────────────────────────────
  function addProduct(product) {
    setProducts((prev) => [...prev, { ...product, id: Date.now() }]);
  }

  function updateProduct(id, data) {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...data } : p))
    );
  }

  function deleteProduct(id) {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }

  // ─── Yetkazib beruvchilar ──────────────────────────────────────────────────
  function addSupplier(supplier) {
    setSuppliers((prev) => [...prev, { ...supplier, id: Date.now() }]);
  }

  function updateSupplier(id, data) {
    setSuppliers((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...data } : s))
    );
  }

  function deleteSupplier(id) {
    setSuppliers((prev) => prev.filter((s) => s.id !== id));
  }

  // ─── Kirim / Chiqim ───────────────────────────────────────────────────────
  function addTransaction(tx) {
    const newTx = { ...tx, id: Date.now() };
    setTransactions((prev) => [newTx, ...prev]);
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === tx.productId) {
          const delta = tx.type === "kirim" ? tx.quantity : -tx.quantity;
          return { ...p, quantity: Math.max(0, p.quantity + delta) };
        }
        return p;
      })
    );
  }

  // ─── Hisobotlar uchun yordamchi ───────────────────────────────────────────
  const lowStockProducts = products.filter((p) => p.quantity <= p.minQuantity);
  const totalValue = products.reduce((s, p) => s + p.quantity * p.price, 0);

  // ─── Ma'lumotlarni tozalash (reset) ───────────────────────────────────────
  function resetAllData() {
    setProducts(initialProducts);
    setSuppliers(initialSuppliers);
    setTransactions(initialTransactions);
  }

  return (
    <StoreContext.Provider
      value={{
        products,
        suppliers,
        transactions,
        lowStockProducts,
        totalValue,
        addProduct,
        updateProduct,
        deleteProduct,
        addSupplier,
        updateSupplier,
        deleteSupplier,
        addTransaction,
        resetAllData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
