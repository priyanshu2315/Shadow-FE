import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Outlet, ScrollRestoration } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
import { useFetch } from "../../hooks/useFetch.js";
import { useLiveUpdates } from "../../hooks/useLiveUpdates.js";
import { useMentionAlerts } from "../../hooks/useMentionAlerts.jsx";
import { useModal } from "../../hooks/useModal.js";
import { fetchMe } from "../../redux/actions/authActions.js";
import { fetchBridgeConfig } from "../../redux/actions/bridgeActions.js";
import { fetchSimulation } from "../../redux/actions/simulationActions.js";
import { Drawer } from "../drawers/Drawer.jsx";
import { Logo } from "./Logo.jsx";
import { Navigation, Sidebar } from "./Sidebar.jsx";
import { SimulationBanner } from "./SimulationBanner.jsx";
import { Topbar } from "./Topbar.jsx";

// Keeps the demo clock current for the whole app.
function SimulationLoader() {
  useFetch(fetchSimulation);
  return <SimulationBanner />;
}

export function AppShell() {
  const dispatch = useDispatch();
  const { token } = useAuth();
  const menu = useModal();
  const isSimulation = useSelector((state) => state.bridge.config.data?.isSimulation ?? false);

  useLiveUpdates(token, useMentionAlerts());
  useFetch(fetchBridgeConfig);
  // The saved session may have ended since the last visit. A 401 leads to sign-in.
  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  return (
    <div className="min-h-dvh">
      <a href="#content" className="sr-only z-50 rounded-[var(--radius)] bg-blue px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <Sidebar logo={<Logo dark />} />
      {menu.isOpen && (
        <Drawer title={<Logo dark />} side="left" dark onClose={menu.close}>
          <Navigation onNavigate={menu.close} />
        </Drawer>
      )}
      <div className="lg:pl-[var(--sidebar-w)]">
        <Topbar onOpenMenu={() => menu.open()} />
        {isSimulation && <SimulationLoader />}
        <main id="content" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-6 outline-none sm:px-6">
          <Outlet />
        </main>
      </div>
      <ScrollRestoration />
    </div>
  );
}
