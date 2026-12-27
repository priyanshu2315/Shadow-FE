const VARIANTS = {
  blue: "bg-blue-lt text-blue-dk",
  green: "bg-green-bg text-green",
  amber: "bg-amber-bg text-amber",
  red: "bg-red-bg text-red",
  purple: "bg-purple-bg text-purple",
  teal: "bg-teal-bg text-teal",
  gray: "bg-bg text-ink-2 ring-1 ring-border-2 ring-inset",
};

export function Badge({ variant = "gray", children }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[12px] font-semibold whitespace-nowrap ${VARIANTS[variant]}`}
    >
      {children}
    </span>
  );
}

// `map` is one of the status maps in constants/badges.js.
// `dot` adds an indicator in the colour of the status.
export function StatusBadge({ map, status, dot = false }) {
  const { label, variant } = map[status] ?? { label: status, variant: "gray" };
  return (
    <Badge variant={variant}>
      {dot && <span className="mr-1.5 size-2 rounded-full bg-current" aria-hidden />}
      {label}
    </Badge>
  );
}
