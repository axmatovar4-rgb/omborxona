import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { StoreProvider } from "./context/StoreContext";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Transactions from "./pages/Transactions";
import Suppliers from "./pages/Suppliers";
import Reports from "./pages/Reports";
import Login from "./pages/Login";

export default function App() {
  const [isAuth, setIsAuth] = useState(
    () => localStorage.getItem("ombor_auth") === "true"
  );

  if (!isAuth) {
    return <Login onLogin={() => setIsAuth(true)} />;
  }

  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout onLogout={() => {
            localStorage.removeItem("ombor_auth");
            setIsAuth(false);
          }} />}>
            <Route index element={<Dashboard />} />
            <Route path="mahsulotlar" element={<Products />} />
            <Route path="harakatlar" element={<Transactions />} />
            <Route path="yetkazuvchilar" element={<Suppliers />} />
            <Route path="hisobotlar" element={<Reports />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
}
