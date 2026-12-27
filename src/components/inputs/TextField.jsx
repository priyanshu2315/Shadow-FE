import { Field } from "./Field.jsx";

// Also used for email, date and time: pass `type`.
export function TextField({ label, hint, error, required = true, type = "text", value, ...props }) {
  return (
    <Field label={label} hint={hint} error={error} required={required}>
      {(attributes) => <input {...attributes} {...props} type={type} value={value ?? ""} className="control" />}
    </Field>
  );
}
