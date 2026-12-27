import { useFormState } from "react-hook-form";
import { Alert } from "../feedback/Alert.jsx";

// Shows an error of the server that belongs to no single field.
export function FormError({ control }) {
  const { errors } = useFormState({ control });
  return errors.root?.server ? <Alert kind="error">{errors.root.server.message}</Alert> : null;
}
