import { Eye, EyeOff, X } from "lucide-react";
import { useState } from "react";
import { Field } from "./Field.jsx";

const TOOL =
  "grid w-10 place-items-center rounded-[var(--radius)] text-ink-2 hover:text-ink disabled:cursor-not-allowed disabled:opacity-60";

// A secret that is pasted, not typed. `locked`: a request is running, the value must not change.
export function TokenField({ label, hint, error, value, locked = false, onClear, ...props }) {
  const [isVisible, setIsVisible] = useState(false);
  const Icon = isVisible ? EyeOff : Eye;
  return (
    <Field label={label} hint={hint} error={error} required>
      {(attributes) => (
        <div className="relative">
          <input
            {...attributes}
            {...props}
            type={isVisible ? "text" : "password"}
            value={value ?? ""}
            readOnly={locked}
            aria-required
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="control pr-[5.25rem]"
          />
          <div className="absolute inset-y-0 right-0 flex">
            {value && (
              <button type="button" onClick={onClear} disabled={locked} aria-label="Clear token" title="Clear token" className={TOOL}>
                <X size={18} aria-hidden />
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsVisible((current) => !current)}
              aria-label={isVisible ? "Hide token" : "Show token"}
              title={isVisible ? "Hide token" : "Show token"}
              className={TOOL}
            >
              <Icon size={18} aria-hidden />
            </button>
          </div>
        </div>
      )}
    </Field>
  );
}
