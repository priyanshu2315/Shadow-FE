import { Field } from "./Field.jsx";
import { Select } from "./Select.jsx";

export function SelectField({ label, hint, error, required = true, ...props }) {
  return (
    <Field label={label} hint={hint} error={error} required={required}>
      {(attributes) => <Select {...attributes} {...props} />}
    </Field>
  );
}
