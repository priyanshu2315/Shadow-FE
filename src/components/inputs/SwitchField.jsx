import { useId } from "react";

export function SwitchField({ label, hint, error, value, onChange, onBlur, disabled = false, dense = false, ref }) {
  const id = useId();
  return (
    <div className={`flex items-start justify-between gap-4 ${dense ? "py-2.5" : "py-3"}`}>
      <div className="min-w-0">
        <span id={`${id}-label`} className={`font-medium ${disabled ? "text-ink-2" : ""}`}>
          {label}
        </span>
        {hint && (
          <p id={`${id}-hint`} className="mt-0.5 text-[13px] text-ink-2">
            {hint}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-0.5 text-[13px] font-medium text-red">
            {error}
          </p>
        )}
      </div>
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={value}
        aria-labelledby={`${id}-label`}
        aria-describedby={hint ? `${id}-hint` : undefined}
        disabled={disabled}
        onClick={() => onChange(!value)}
        onBlur={onBlur}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${value ? "bg-blue" : "bg-muted"}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform ${value ? "translate-x-5" : ""}`}
        />
      </button>
    </div>
  );
}
