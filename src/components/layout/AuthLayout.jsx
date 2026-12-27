import { useEffect } from "react";
import { Logo } from "./Logo.jsx";

export function AuthLayout({ title, description, footer, children }) {
  useEffect(() => {
    document.title = `${title} · Shadow`;
  }, [title]);

  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-6 shadow-[var(--sh)] sm:p-8">
          <h1 className="text-xl">{title}</h1>
          {description && <p className="mt-1.5 text-ink-2">{description}</p>}
          <div className="mt-6">{children}</div>
        </div>
        {footer && <p className="mt-5 text-center text-ink-2">{footer}</p>}
      </div>
    </main>
  );
}
