import { Navigate } from "react-router-dom";
import { FullPageLoader } from "../components/feedback/FullPageLoader.jsx";
import { ROUTES } from "../constants/routes.js";
import { useLocalFetch } from "../hooks/useLocalFetch.js";
import { fetchConnection } from "../redux/actions/bridgeActions.js";

const NO_ARGUMENTS = {};

// First stop after signing in: people without Bridge connect it, everybody else sees the dashboard.
export default function HomePage() {
  const { data, loading } = useLocalFetch(fetchConnection, NO_ARGUMENTS);
  if (loading) return <FullPageLoader />;
  // Tells the Bridge page to go on to the dashboard after connecting.
  if (data?.status === "NOT_CONNECTED") return <Navigate to={ROUTES.BRIDGE} replace state={{ isOnboarding: true }} />;
  return <Navigate to={ROUTES.DASHBOARD} replace />;
}
