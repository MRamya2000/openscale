import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import VendorDashboard from "./pages/VendorDashboard";
import CustomerDashboard from "./pages/CustomerDashboard";
import { useAuth } from "./auth/AuthContext";

export default function App() {
  const { role } = useAuth();

  return (
    <BrowserRouter>
      <Routes>

        {/* default */}
        <Route path="/" element={<Navigate to="/login" />} />

        {/* login */}
        <Route path="/login" element={<Login />} />

        {/* vendor */}
        <Route
          path="/vendor"
          element={role === "vendor" ? <VendorDashboard /> : <Navigate to="/login" />}
        />

        {/* customer */}
        <Route
          path="/customer"
          element={role === "customer" ? <CustomerDashboard /> : <Navigate to="/login" />}
        />

      </Routes>
    </BrowserRouter>
  );
}
