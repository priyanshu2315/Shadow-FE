export function Logo({ dark = false }) {
  return (
    <span className={`flex items-center gap-2.5 font-display text-lg font-semibold ${dark ? "text-white" : "text-navy"}`}>
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden>
        <circle cx="20" cy="18" r="10" className="fill-blue" />
        <circle cx="12" cy="13" r="10" className={dark ? "fill-white" : "fill-navy"} />
      </svg>
      Shadow
    </span>
  );
}
