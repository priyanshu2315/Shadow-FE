import { ChevronLeft, ChevronRight } from "lucide-react";
import { IconButton } from "../buttons/IconButton.jsx";
import { RowsPerPage } from "./RowsPerPage.jsx";

export function Pagination({ skip, limit, totalCount, onPage, onLimit }) {
  const last = Math.min(skip + limit, totalCount);
  return (
    <nav aria-label="Pages" className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3">
      <RowsPerPage value={limit} onChange={onLimit} />
      <div className="flex items-center gap-2">
        <span className="mono text-ink-2" aria-live="polite">
          {totalCount === 0 ? 0 : skip + 1}–{last} of {totalCount}
        </span>
        <IconButton icon={ChevronLeft} label="Previous page" disabled={skip === 0} onClick={() => onPage(Math.max(0, skip - limit))} />
        <IconButton icon={ChevronRight} label="Next page" disabled={last >= totalCount} onClick={() => onPage(skip + limit)} />
      </div>
    </nav>
  );
}
