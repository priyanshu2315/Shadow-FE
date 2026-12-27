import { useId } from "react";

// Label, hint and error around one control. `children` receives the attributes that connect them.
export function Field({ label, hint, error, required = false, action, children }) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="font-medium">
          {label}
          {!required && <span className="font-normal text-muted"> (optional)</span>}
        </label>
        {action}
      </div>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy || undefined })}
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-[13px] text-ink-2">
          {hint}
        </p>
      )}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  );
}

export function FieldError({ id, children }) {
  return (
    <p id={id} role="alert" className="mt-1.5 text-[13px] font-medium text-red">
      {children}
    </p>
  );
}
