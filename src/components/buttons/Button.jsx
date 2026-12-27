import { LoaderCircle } from "lucide-react";
import { Link } from "react-router-dom";

const VARIANTS = {
  primary: "bg-blue text-white hover:bg-blue-dk",
  secondary: "border border-border-2 bg-surface text-ink hover:bg-bg",
  danger: "bg-red text-white hover:bg-red/90",
  ghost: "text-ink-2 hover:bg-bg hover:text-ink",
};

const SIZES = {
  sm: "min-h-8 px-3 text-[13px]",
  md: "min-h-10 px-4",
};

// With `to` it is a link that looks like a button.
export function Button({
  to,
  state,
  variant = "secondary",
  size = "md",
  icon: Icon,
  loading = false,
  disabled = false,
  type = "button",
  className = "",
  children,
  ...props
}) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-[var(--radius)] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${SIZES[size]} ${className}`;
  const content = (
    <>
      {loading ? <LoaderCircle size={16} className="animate-spin" aria-hidden /> : Icon && <Icon size={16} aria-hidden />}
      {children}
    </>
  );
  if (to) {
    return (
      <Link to={to} state={state} className={classes} {...props}>
        {content}
      </Link>
    );
  }
  return (
    <button type={type} disabled={disabled || loading} aria-busy={loading || undefined} className={classes} {...props}>
      {content}
    </button>
  );
}
