import { Navigate, Outlet, useLocation } from "react-router-dom";
import { ROUTES } from "../constants/routes.js";
import { useAuth } from "../hooks/useAuth.js";

// Sign-in pages. Whoever is signed in goes on to the page they wanted.
export function PublicRoute() {
  const { isSignedIn } = useAuth();
  const { state } = useLocation();
  return isSignedIn ? <Navigate to={state?.from ?? ROUTES.HOME} replace /> : <Outlet />;
}
