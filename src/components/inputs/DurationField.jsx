import { useId } from "react";
import { FieldError } from "./Field.jsx";

const digits = (text) => text.replace(/\D/g, "").slice(0, 3);

// Value: { minutes, seconds }, both as typed. An empty box counts as 0.
export function DurationField({ label, hint, error, value, onChange, onBlur, name, ref }) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  const box = (part, text, inputRef) => (
    <label className="flex items-center gap-1.5">
      <input
        ref={inputRef}
        name={`${name}.${part}`}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={value[part]}
        onChange={(event) => onChange({ ...value, [part]: digits(event.target.value) })}
        onBlur={onBlur}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className="control !w-14 text-right"
      />
      {text}
    </label>
  );
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 font-medium">{label}</legend>
      <div className="flex flex-wrap gap-x-3 gap-y-2">
        {box("minutes", "min", ref)}
        {box("seconds", "sec")}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-[13px] text-ink-2">
          {hint}
        </p>
      )}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </fieldset>
  );
}
