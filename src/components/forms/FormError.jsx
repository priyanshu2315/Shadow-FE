import { useFormState } from "react-hook-form";
import { Alert } from "../feedback/Alert.jsx";

// Shows an error of the server that belongs to no single field. `action` is an optional button.
export function FormError({ control, action }) {
  const { errors } = useFormState({ control });
  return errors.root?.server ? (
    <Alert kind="error" action={action}>
      {errors.root.server.message}
    </Alert>
  ) : null;
}
