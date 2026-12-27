import { useEffect } from "react";

export function PageHead({ title, badge, description, actions }) {
  useEffect(() => {
    document.title = `${title} · Shadow`;
  }, [title]);

  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-[22px] break-words">{title}</h1>
          {badge}
        </div>
        {description && <p className="mt-1 text-ink-2">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
