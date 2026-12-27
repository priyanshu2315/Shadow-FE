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
  return <Navigate to={data?.status === "NOT_CONNECTED" ? ROUTES.BRIDGE : ROUTES.DASHBOARD} replace />;
}
