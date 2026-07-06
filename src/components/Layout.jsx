import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ArrowLeftRight,
  Truck,
  BarChart2,
  AlertTriangle,
} from "lucide-react";
import { useStore } from "../context/StoreContext";

const navItems = [
  { to: "/", label: "Bosh sahifa", icon: LayoutDashboard },
  { to: "/mahsulotlar", label: "Mahsulotlar", icon: Package },
  { to: "/harakatlar", label: "Kirim / Chiqim", icon: ArrowLeftRight },
  { to: "/yetkazuvchilar", label: "Yetkazuvchilar", icon: Truck },
  { to: "/hisobotlar", label: "Hisobotlar", icon: BarChart2 },
];

export default function Layout() {
  const { lowStockProducts } = useStore();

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

        <div className="sidebar-footer">
          <p>v1.0.0</p>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
