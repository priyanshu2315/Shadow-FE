import ReactSelect from "react-select";

const CLASS_NAMES = {
  control: ({ isFocused, isDisabled }) =>
    `!min-h-10 rounded-[var(--radius)] border bg-surface pl-3 pr-1 text-base sm:text-[14px] ${isFocused ? "border-blue outline-2 outline-blue/30" : "border-border-2"} ${isDisabled ? "opacity-60" : ""}`,
  placeholder: () => "text-muted",
  valueContainer: () => "gap-1 py-1",
  dropdownIndicator: () => "px-2 text-muted",
  clearIndicator: () => "px-1 text-muted hover:text-ink",
  multiValue: () => "rounded-[var(--radius-sm)] bg-blue-lt text-blue-dk",
  multiValueLabel: () => "px-2 py-0.5 text-[13px]",
  multiValueRemove: () => "rounded-[var(--radius-sm)] px-1 hover:bg-blue hover:text-white",
  menu: () => "z-20 mt-1 rounded-[var(--radius)] border border-border bg-surface p-1 shadow-[var(--sh-lg)]",
  option: ({ isFocused, isSelected }) =>
    `rounded-[var(--radius-sm)] px-3 py-2 ${isSelected ? "bg-blue text-white" : isFocused ? "bg-bg" : ""}`,
  noOptionsMessage: () => "px-3 py-2 text-ink-2",
};

// react-select with plain values: value is "A", or ["A", "B"] with `isMulti`.
export function Select({ id, value, onChange, options, isMulti = false, ...props }) {
  const selected = isMulti
    ? options.filter((option) => value.includes(option.value))
    : (options.find((option) => option.value === value) ?? null);
  return (
    <ReactSelect
      unstyled
      inputId={id}
      classNames={CLASS_NAMES}
      options={options}
      value={selected}
      isMulti={isMulti}
      onChange={(next) => onChange(isMulti ? next.map((option) => option.value) : (next?.value ?? ""))}
      {...props}
    />
  );
}
