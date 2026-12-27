import { Link } from "react-router-dom";

export function KpiGrid({ children }) {
  return <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{children}</div>;
}

export function KpiCard({ label, value, hint, icon: Icon, to }) {
  return (
    <Link
      to={to}
      className="rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-[var(--sh-sm)] transition-shadow hover:shadow-[var(--sh)]"
    >
      <div className="flex items-center justify-between gap-2 text-ink-2">
        <span className="text-[13px] font-medium">{label}</span>
        <Icon size={18} aria-hidden />
      </div>
      <p className="mt-2 font-mono text-2xl font-semibold tabular-nums">{value}</p>
      <p className="mt-0.5 text-[12px] text-ink-2">{hint}</p>
    </Link>
  );
}
