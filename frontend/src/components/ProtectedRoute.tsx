import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { getStored } from "../services/api";
import type { UserRole } from "../types";

type ProtectedRouteProps = {
  role: UserRole;
  children: ReactNode;
};

export default function ProtectedRoute({
  role,
  children,
}: ProtectedRouteProps) {
  const session = getStored();
  if (!session) return <Navigate to="/login" />;
  if (session.user.userType !== role) return <Navigate to="/homes" />;
  return children;
}
