import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ArrowLeftRight,
  Truck,
  BarChart2,
  AlertTriangle,
  LogOut,
} from "lucide-react";
import { useStore } from "../context/StoreContext";

const navItems = [
  { to: "/", label: "Bosh sahifa", icon: LayoutDashboard },
  { to: "/mahsulotlar", label: "Mahsulotlar", icon: Package },
  { to: "/harakatlar", label: "Kirim / Chiqim", icon: ArrowLeftRight },
  { to: "/yetkazuvchilar", label: "Yetkazuvchilar", icon: Truck },
  { to: "/hisobotlar", label: "Hisobotlar", icon: BarChart2 },
];

export default function Layout({ onLogout }) {
  const { lowStockProducts } = useStore();

  function handleLogout() {
    if (window.confirm("Tizimdan chiqmoqchimisiz?")) {
      onLogout();
    }
  }

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <Package size={28} />
          <span>OmborPro</span>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                "nav-item" + (isActive ? " active" : "")
              }
            >
              <Icon size={20} />
              <span>{label}</span>
              {to === "/mahsulotlar" && lowStockProducts.length > 0 && (
                <span className="badge-warning">
                  <AlertTriangle size={12} />
                  {lowStockProducts.length}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="user-avatar">A</div>
            <div className="user-info">
              <p className="user-name">Admin</p>
              <p className="user-role">Ombor boshqaruvchi</p>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Chiqish</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
