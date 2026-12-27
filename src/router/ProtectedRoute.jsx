import { Navigate, Outlet, useLocation } from "react-router-dom";
import { ROUTES } from "../constants/routes.js";
import { useAuth } from "../hooks/useAuth.js";

// Remembers the wanted page, so a link from an email or a notification works after signing in.
export function ProtectedRoute() {
  const { isSignedIn, signedOut } = useAuth();
  const location = useLocation();
  if (isSignedIn) return <Outlet />;
  return <Navigate to={ROUTES.LOGIN} replace state={signedOut ? null : { from: location }} />;
}
