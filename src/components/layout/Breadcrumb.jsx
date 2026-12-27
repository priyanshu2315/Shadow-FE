import { ChevronRight } from "lucide-react";
import { Fragment } from "react";
import { Link, useMatches } from "react-router-dom";

// Routes describe themselves with `handle.crumbs`: [{ label, to }]. The last one is the current page.
export function Breadcrumb() {
  const crumbs = useMatches().findLast((match) => match.handle?.crumbs)?.handle.crumbs ?? [];
  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex items-center gap-1.5 text-[13px]">
        {crumbs.map(({ label, to }, index) => (
          <Fragment key={label}>
            {index > 0 && <ChevronRight size={14} className="shrink-0 text-muted" aria-hidden />}
            <li className="truncate">
              {index < crumbs.length - 1 ? (
                <Link to={to} className="text-ink-2 hover:text-ink">
                  {label}
                </Link>
              ) : (
                <span aria-current="page" className="font-medium">
                  {label}
                </span>
              )}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}
