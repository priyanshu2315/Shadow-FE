// `dense` needs less height, for pages that should fit on one screen.
export function Card({ title, description, action, padded = true, dense = false, className = "", children }) {
  return (
    <section className={`rounded-[var(--radius-lg)] border border-border bg-surface shadow-[var(--sh-sm)] ${className}`}>
      {(title || action) && (
        <header className={`flex flex-wrap justify-between gap-3 border-b border-border px-5 ${dense ? "min-h-11 items-center py-1.5" : "items-start py-4"}`}>
          <div>
            <h2 className="text-[15px]">{title}</h2>
            {description && <p className="mt-0.5 text-[13px] text-ink-2">{description}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={padded ? (dense ? "px-5 py-3" : "p-5") : ""}>{children}</div>
    </section>
  );
}
