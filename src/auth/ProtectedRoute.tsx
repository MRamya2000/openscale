import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function ProtectedRoute({ role, children }: any) {
  const { role: userRole } = useAuth();

  if (!userRole) return <Navigate to="/login" />;
  if (userRole && userRole !== role) return <Navigate to="/login" />;

  return children;
}
