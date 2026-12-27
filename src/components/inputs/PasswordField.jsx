import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Field } from "./Field.jsx";

export function PasswordField({ label, hint, error, value, ...props }) {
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
            autoCapitalize="none"
            spellCheck={false}
            className="control pr-11"
          />
          <button
            type="button"
            onClick={() => setIsVisible((current) => !current)}
            aria-label={isVisible ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-[var(--radius)] text-ink-2 hover:text-ink"
          >
            <Icon size={18} aria-hidden />
          </button>
        </div>
      )}
    </Field>
  );
}
