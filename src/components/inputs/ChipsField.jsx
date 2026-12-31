import { useId } from "react";
import { FieldError } from "./Field.jsx";

const SIZES = { sm: "min-h-8 px-3", md: "min-h-10 px-1" };

// One choice out of a few short ones, side by side. options: [{ value, label }]
export function ChipsField({ label, hideLabel = false, size = "md", options, value, onChange, onBlur, name, error, ref }) {
  const id = useId();
  return (
    <fieldset className="min-w-0" aria-describedby={error ? `${id}-error` : undefined}>
      <legend className={hideLabel ? "sr-only" : "mb-1.5 font-medium"}>{label}</legend>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {options.map((option, index) => {
          const isSelected = option.value === value;
          return (
            <label
              key={option.value}
              className={`flex cursor-pointer items-center justify-center rounded-[var(--radius)] border text-[13px] font-medium whitespace-nowrap has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue ${SIZES[size]} ${isSelected ? "border-blue bg-blue text-white" : "border-border-2 bg-surface text-ink-2 hover:bg-bg"}`}
            >
              <input
                ref={index === 0 ? ref : undefined}
                type="radio"
                name={`${id}-${name}`}
                checked={isSelected}
                onChange={() => onChange(option.value)}
                onBlur={onBlur}
                className="sr-only"
              />
              {option.label}
            </label>
          );
        })}
      </div>
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </fieldset>
  );
}
