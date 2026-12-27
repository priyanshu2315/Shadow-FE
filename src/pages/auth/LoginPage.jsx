import { useState } from "react";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { Button } from "../../components/buttons/Button.jsx";
import { Alert } from "../../components/feedback/Alert.jsx";
import { FormError } from "../../components/forms/FormError.jsx";
import { FormField } from "../../components/forms/FormField.jsx";
import { PasswordField } from "../../components/inputs/PasswordField.jsx";
import { TextField } from "../../components/inputs/TextField.jsx";
import { AuthLayout } from "../../components/layout/AuthLayout.jsx";
import { ROUTES } from "../../constants/routes.js";
import { useAppForm } from "../../hooks/useAppForm.js";
import { login, resendVerification } from "../../redux/actions/authActions.js";
import { notify } from "../../utils/notify.js";
import { loginSchema } from "../../validation/authSchema.js";

export default function LoginPage() {
  const dispatch = useDispatch();
  const [unverifiedEmail, setUnverifiedEmail] = useState(null);
  const { control, formState, setValue, getValues, submit } = useAppForm({
    schema: loginSchema,
    defaultValues: { email: "", password: "" },
  });

  // After success PublicRoute leads to the wanted page.
  const onSubmit = submit(login, {
    onError: (error) => {
      setValue("password", "");
      setUnverifiedEmail(error.code === "EMAIL_NOT_VERIFIED" ? getValues("email") : null);
    },
  });

  const resend = async () => {
    const result = await dispatch(resendVerification(unverifiedEmail));
    if (resendVerification.fulfilled.match(result)) notify.success(result.payload.message);
    else notify.error(result.payload.message);
  };

  return (
    <AuthLayout
      title="Sign in"
      description="Your schedules keep running while you are away."
      footer={
        <>
          New to Shadow?{" "}
          {/* Without the wanted page: a new account always starts with connecting Bridge. */}
          <Link to={ROUTES.REGISTER} className="link">
            Create account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormField control={control} name="email" as={TextField} type="email" label="Email" autoComplete="email" autoFocus />
        <FormField control={control} name="password" as={PasswordField} label="Password" autoComplete="current-password" />
        <FormError control={control} />
        {unverifiedEmail && (
          <Alert
            kind="info"
            action={
              <Button size="sm" onClick={resend}>
                Send the email again
              </Button>
            }
          >
            Open the link in the email that we sent to {unverifiedEmail}.
          </Alert>
        )}
        <Button type="submit" variant="primary" loading={formState.isSubmitting} className="w-full">
          Sign in
        </Button>
        <p className="text-center">
          <Link to={ROUTES.FORGOT_PASSWORD} className="link">
            Forgot password?
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
