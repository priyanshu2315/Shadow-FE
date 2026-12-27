export function FilterDateRange({ from, to, onChangeFrom, onChangeTo }) {
  const box = (label, value, onChange, limits) => (
    <label className="flex min-w-0 flex-1 items-center gap-2">
      <span className="w-9 text-[13px] text-ink-2 sm:w-auto">{label}</span>
      <input
        type="date"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="control min-w-0"
        {...limits}
      />
    </label>
  );
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      {box("From", from, onChangeFrom, { max: to || undefined })}
      {box("To", to, onChangeTo, { min: from || undefined })}
    </div>
  );
}
