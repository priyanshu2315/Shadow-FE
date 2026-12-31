import { useEffect } from "react";

// `dense` needs less height, for pages that should fit on one screen.
export function PageHead({ title, badge, description, actions, dense = false }) {
  useEffect(() => {
    document.title = `${title} · Shadow`;
  }, [title]);

  return (
    <div className={`flex flex-wrap items-start justify-between gap-4 ${dense ? "-mt-2 mb-3" : "mb-5"}`}>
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
