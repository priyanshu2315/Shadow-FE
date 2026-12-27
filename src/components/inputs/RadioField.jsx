import { useId } from "react";
import { FieldError } from "./Field.jsx";

// One choice out of a few, shown as boxes. options: [{ value, label, description }]
export function RadioField({ label, options, value, onChange, onBlur, name, error, stacked = false, ref }) {
  const id = useId();
  return (
    <fieldset className="min-w-0" aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="mb-1.5 font-medium">{label}</legend>
      <div className={`grid gap-2 ${stacked ? "" : "sm:grid-cols-2"}`}>
        {options.map((option, index) => (
          <label
            key={option.value}
            className={`flex cursor-pointer items-start gap-3 rounded-[var(--radius)] border px-3 py-2.5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue ${option.value === value ? "border-blue bg-blue-lt" : "border-border-2 bg-surface hover:bg-bg"}`}
          >
            <input
              ref={index === 0 ? ref : undefined}
              type="radio"
              name={`${id}-${name}`}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              onBlur={onBlur}
              className="mt-0.5 size-4 accent-blue outline-none"
            />
            <span className="min-w-0">
              <span className="font-medium">{option.label}</span>
              {option.description && <span className="mt-0.5 block text-[13px] text-ink-2">{option.description}</span>}
            </span>
          </label>
        ))}
      </div>
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </fieldset>
  );
}
