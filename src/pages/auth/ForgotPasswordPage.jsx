import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../../components/buttons/Button.jsx";
import { Alert } from "../../components/feedback/Alert.jsx";
import { FormError } from "../../components/forms/FormError.jsx";
import { FormField } from "../../components/forms/FormField.jsx";
import { TextField } from "../../components/inputs/TextField.jsx";
import { AuthLayout } from "../../components/layout/AuthLayout.jsx";
import { ROUTES } from "../../constants/routes.js";
import { useAppForm } from "../../hooks/useAppForm.js";
import { forgotPassword } from "../../redux/actions/authActions.js";
import { emailSchema } from "../../validation/authSchema.js";

export default function ForgotPasswordPage() {
  const [message, setMessage] = useState(null);
  const { control, formState, submit } = useAppForm({ schema: emailSchema, defaultValues: { email: "" } });

  const onSubmit = submit(forgotPassword, {
    prepare: ({ email }) => email,
    onSuccess: (payload) => setMessage(payload.message),
  });

  return (
    <AuthLayout
      title="Forgot password"
      description="Enter your email address. We send you a link to choose a new password."
      footer={
        <Link to={ROUTES.LOGIN} className="link">
          Back to sign in
        </Link>
      }
    >
      {message ? (
        <Alert kind="success">{message}</Alert>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <FormField control={control} name="email" as={TextField} type="email" label="Email" autoComplete="email" autoFocus />
          <FormError control={control} />
          <Button type="submit" variant="primary" loading={formState.isSubmitting} className="w-full">
            Send link
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
