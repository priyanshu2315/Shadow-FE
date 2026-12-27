import { Link } from "react-router-dom";

const CLASSES =
  "inline-flex size-9 shrink-0 items-center justify-center rounded-[var(--radius)] text-ink-2 transition-colors hover:bg-bg hover:text-ink disabled:cursor-not-allowed disabled:opacity-60";

// `label` is read aloud and shown as a tooltip.
export function IconButton({ icon: Icon, label, to, className = "", children, ...props }) {
  const shared = { "aria-label": label, title: label, className: `${CLASSES} ${className}` };
  if (to) {
    return (
      <Link to={to} {...shared} {...props}>
        <Icon size={18} aria-hidden />
      </Link>
    );
  }
  return (
    <button type="button" {...shared} {...props}>
      <Icon size={18} aria-hidden />
      {children}
    </button>
  );
}
