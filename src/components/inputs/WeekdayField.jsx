import { useId } from "react";
import { WEEKDAYS } from "../../constants/options.js";
import { Button } from "../buttons/Button.jsx";
import { FieldError } from "./Field.jsx";

const SHORTCUTS = [
  { label: "Weekdays", days: [1, 2, 3, 4, 5] },
  { label: "Every day", days: [1, 2, 3, 4, 5, 6, 7] },
];

// Value: [1, 2, 3], where 1 is Monday and 7 is Sunday.
export function WeekdayField({ label, value, onChange, onBlur, error, ref }) {
  const id = useId();
  const toggle = (day) =>
    onChange(value.includes(day) ? value.filter((item) => item !== day) : [...value, day].sort((a, b) => a - b));

  return (
    <fieldset className="min-w-0" aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="mb-1.5 font-medium">{label}</legend>
      <div className="grid grid-cols-7 gap-1.5 sm:max-w-md">
        {WEEKDAYS.map((day, index) => {
          const isSelected = value.includes(day.value);
          return (
            <button
              key={day.value}
              ref={index === 0 ? ref : undefined}
              type="button"
              aria-pressed={isSelected}
              aria-label={day.label}
              onClick={() => toggle(day.value)}
              onBlur={onBlur}
              className={`min-h-10 rounded-[var(--radius)] border text-[13px] font-medium ${isSelected ? "border-blue bg-blue text-white" : "border-border-2 bg-surface text-ink-2 hover:bg-bg"}`}
            >
              {day.short}
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex gap-2">
        {SHORTCUTS.map((shortcut) => (
          <Button key={shortcut.label} size="sm" onClick={() => onChange(shortcut.days)}>
            {shortcut.label}
          </Button>
        ))}
      </div>
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </fieldset>
  );
}
