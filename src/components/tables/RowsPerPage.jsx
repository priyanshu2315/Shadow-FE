import { PAGE_SIZES } from "../../constants/options.js";

export function RowsPerPage({ value, onChange }) {
  return (
    <label className="flex items-center gap-2 text-[13px] text-ink-2">
      Rows
      <select
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="min-h-9 rounded-[var(--radius)] border border-border-2 bg-surface px-2 text-ink"
      >
        {PAGE_SIZES.map((size) => (
          <option key={size} value={size}>
            {size}
          </option>
        ))}
      </select>
    </label>
  );
}
