export function Card({ title, description, action, padded = true, className = "", children }) {
  return (
    <section className={`rounded-[var(--radius-lg)] border border-border bg-surface shadow-[var(--sh-sm)] ${className}`}>
      {(title || action) && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4">
          <div>
            <h2 className="text-[15px]">{title}</h2>
            {description && <p className="mt-0.5 text-[13px] text-ink-2">{description}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={padded ? "p-5" : ""}>{children}</div>
    </section>
  );
}
