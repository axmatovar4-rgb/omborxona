import { BrowserRouter, Routes, Route } from "react-router-dom";
import { StoreProvider } from "./context/StoreContext";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Transactions from "./pages/Transactions";
import Suppliers from "./pages/Suppliers";
import Reports from "./pages/Reports";

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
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
