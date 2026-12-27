import { Menu, Search } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { ROUTES } from "../../constants/routes.js";
import { useAuth } from "../../hooks/useAuth.js";
import { IconButton } from "../buttons/IconButton.jsx";
import { AlertsPanel } from "./AlertsPanel.jsx";
import { Breadcrumb } from "./Breadcrumb.jsx";

function QuickSearch() {
  const navigate = useNavigate();
  const search = (event) => {
    event.preventDefault();
    const text = new FormData(event.currentTarget).get("search").trim();
    event.currentTarget.reset();
    navigate({ pathname: ROUTES.SCHEDULES, search: text ? `?${new URLSearchParams({ search: text })}` : "" });
  };
  return (
    <search className="hidden w-56 md:block">
      <form onSubmit={search} className="relative">
      <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" aria-hidden />
      <input name="search" type="search" maxLength={120} aria-label="Find a scheduler" placeholder="Find a scheduler" className="control pl-9" />
      </form>
    </search>
  );
}

export function Topbar({ onOpenMenu }) {
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-10 flex h-[var(--topbar-h)] items-center gap-3 border-b border-border bg-surface px-4 sm:px-6">
      <IconButton icon={Menu} label="Open menu" onClick={onOpenMenu} className="lg:hidden" />
      <div className="min-w-0 flex-1">
        <Breadcrumb />
      </div>
      <QuickSearch />
      <AlertsPanel />
      <Link
        to={ROUTES.SETTINGS}
        aria-label={`Settings of ${user.name}`}
        title={user.name}
        className="grid size-9 shrink-0 place-items-center rounded-full bg-navy font-display text-[13px] font-semibold text-white"
      >
        {user.name.slice(0, 1).toUpperCase()}
      </Link>
    </header>
  );
}
