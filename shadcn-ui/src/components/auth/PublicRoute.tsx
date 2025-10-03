import { Navigate } from "react-router-dom";
import { useAuthContext } from "@/contexts/AuthContext";

export function PublicRoute({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuthContext();

  if (loading) return <div>Loading...</div>;
  if (user) return <Navigate to="/dashboard" replace />;

  return children;
}