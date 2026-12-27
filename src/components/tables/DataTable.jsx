import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { memo } from "react";
import { Skeleton } from "../feedback/Skeleton.jsx";

const SKELETON_ROWS = [1, 2, 3, 4, 5];
const INTERACTIVE = "a, button, input, select, label, dialog";

function SortHeader({ column, sortBy, sortOrder, onSort }) {
  const isActive = column.sortKey === sortBy;
  const Icon = !isActive ? ArrowUpDown : sortOrder === "asc" ? ArrowUp : ArrowDown;
  return (
    <button
      type="button"
      onClick={() => onSort(column.sortKey, isActive && sortOrder === "asc" ? "desc" : "asc")}
      className="inline-flex items-center gap-1.5 font-semibold hover:text-ink"
    >
      {column.header}
      <Icon size={14} className={isActive ? "text-blue" : "text-muted-2"} aria-hidden />
    </button>
  );
}

// The row is a shortcut for the mouse. The first column holds a real link for everybody else.
const openRow = (event, row, onRowClick) => {
  if (!event.target.closest(INTERACTIVE) && !window.getSelection().toString()) onRowClick(row);
};

const Row = memo(function Row({ row, columns, onRowClick }) {
  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events
    <tr
      onClick={onRowClick && ((event) => openRow(event, row, onRowClick))}
      className={`border-t border-border ${onRowClick ? "cursor-pointer hover:bg-surface-2" : ""}`}
    >
      {columns.map((column) => (
        <td key={column.key} className={`px-4 py-3 align-middle first:pl-5 last:pr-5 ${column.mono ? "mono whitespace-nowrap" : ""}`}>
          {column.render(row)}
        </td>
      ))}
    </tr>
  );
});

// On narrow screens every row becomes a card: first the title column, then label and value.
const RowCard = memo(function RowCard({ row, columns }) {
  const [title, ...others] = columns;
  return (
    <li className="space-y-3 border-t border-border px-4 py-4 first:border-t-0">
      <div>{title.render(row)}</div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
        {others
          .filter((column) => column.header)
          .map((column) => (
            <div key={column.key} className={`min-w-0 ${column.wide ? "col-span-2" : ""}`}>
              <dt className="text-[12px] text-ink-2">{column.header}</dt>
              <dd className={`break-words ${column.mono ? "mono" : ""}`}>{column.render(row)}</dd>
            </div>
          ))}
      </dl>
      {others
        .filter((column) => !column.header)
        .map((column) => (
          <div key={column.key}>{column.render(row)}</div>
        ))}
    </li>
  );
});

// columns: [{ key, header, render(row), sortKey, mono, wide }]. A column without a header holds
// the actions. Columns must be defined outside the component, so rows are not drawn again.
export function DataTable({ columns, rows, loading, sortBy, sortOrder, onSort, onRowClick, caption }) {
  if (loading && rows.length === 0) {
    return (
      <div role="status" aria-label="Loading" className="space-y-4 p-5">
        {SKELETON_ROWS.map((row) => (
          <Skeleton key={row} className="h-6 w-full" />
        ))}
      </div>
    );
  }
  return (
    <div aria-busy={loading} className={`overflow-hidden first:rounded-t-[var(--radius-lg)] ${loading ? "opacity-60 transition-opacity" : ""}`}>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left">
          <caption className="sr-only">{caption}</caption>
          <thead className="bg-surface-2 text-[13px] text-ink-2">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={column.sortKey && column.sortKey === sortBy ? (sortOrder === "asc" ? "ascending" : "descending") : undefined}
                  className="px-4 py-2.5 font-semibold whitespace-nowrap first:pl-5 last:pr-5"
                >
                  {column.sortKey ? (
                    <SortHeader column={column} sortBy={sortBy} sortOrder={sortOrder} onSort={onSort} />
                  ) : (
                    column.header || <span className="sr-only">Actions</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <Row key={row.id} row={row} columns={columns} onRowClick={onRowClick} />
            ))}
          </tbody>
        </table>
      </div>
      <ul className="md:hidden">
        {rows.map((row) => (
          <RowCard key={row.id} row={row} columns={columns} />
        ))}
      </ul>
    </div>
  );
}
