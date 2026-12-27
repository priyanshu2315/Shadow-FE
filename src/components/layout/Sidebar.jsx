import { CalendarPlus, LogOut } from "lucide-react";
import { useSelector } from "react-redux";
import { Link, NavLink } from "react-router-dom";
import { NAV_GROUPS } from "../../constants/nav.js";
import { ROUTES } from "../../constants/routes.js";
import { useAuth } from "../../hooks/useAuth.js";
import { Button } from "../buttons/Button.jsx";

const ITEM = "flex min-h-10 w-full items-center gap-3 rounded-[var(--radius)] px-3 font-medium transition-colors focus-visible:outline-white";

// The content of the navigation: in the sidebar on wide screens, in a drawer on phones.
export function Navigation({ onNavigate }) {
  const { signOut } = useAuth();
  const isSimulation = useSelector((state) => state.bridge.config.data?.isSimulation ?? false);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-3 pb-4">
      <Button to={ROUTES.SCHEDULE_NEW} variant="primary" icon={CalendarPlus} className="shrink-0 focus-visible:outline-white" onClick={onNavigate}>
        Create Scheduler
      </Button>
      <nav aria-label="Main" className="flex-1 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <p className="px-3 pb-1.5 text-[12px] font-semibold text-white/60">{group.title}</p>
            <ul className="space-y-0.5">
              {group.items
                .filter((item) => !item.simulationOnly || isSimulation)
                .map(({ to, label, icon: Icon }) => (
                  <li key={to}>
                    <NavLink
                      to={to}
                      onClick={onNavigate}
                      className={({ isActive }) => `${ITEM} ${isActive ? "bg-navy-3 text-white" : "text-white/80 hover:bg-navy-2 hover:text-white"}`}
                    >
                      <Icon size={18} aria-hidden />
                      {label}
                    </NavLink>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </nav>
      <button type="button" onClick={signOut} className={`${ITEM} shrink-0 text-white/80 hover:bg-navy-2 hover:text-white`}>
        <LogOut size={18} aria-hidden />
        Sign out
      </button>
    </div>
  );
}

export function Sidebar({ logo }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-[var(--sidebar-w)] flex-col bg-navy lg:flex">
      <Link to={ROUTES.DASHBOARD} className="flex h-[var(--topbar-h)] shrink-0 items-center px-6 focus-visible:-outline-offset-4 focus-visible:outline-white">
        {logo}
      </Link>
      <div className="flex min-h-0 flex-1 flex-col pt-3">
        <Navigation />
      </div>
    </aside>
  );
}
