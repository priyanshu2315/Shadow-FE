import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../../components/buttons/Button.jsx";
import { FormError } from "../../components/forms/FormError.jsx";
import { FormField } from "../../components/forms/FormField.jsx";
import { PasswordField } from "../../components/inputs/PasswordField.jsx";
import { SelectField } from "../../components/inputs/SelectField.jsx";
import { TextField } from "../../components/inputs/TextField.jsx";
import { AuthLayout } from "../../components/layout/AuthLayout.jsx";
import { timezoneOptions } from "../../constants/options.js";
import { ROUTES } from "../../constants/routes.js";
import { useAppForm } from "../../hooks/useAppForm.js";
import { register } from "../../redux/actions/authActions.js";
import { registerSchema } from "../../validation/authSchema.js";

const DEFAULT_TIMEZONE = "Asia/Kolkata";

export default function RegisterPage() {
  const [emailToConfirm, setEmailToConfirm] = useState(null);
  const timezones = useMemo(() => timezoneOptions(DEFAULT_TIMEZONE), []);
  const { control, formState, submit } = useAppForm({
    schema: registerSchema,
    defaultValues: { name: "", email: "", password: "", timezone: DEFAULT_TIMEZONE },
  });

  const onSubmit = submit(register, {
    onSuccess: ({ verificationRequired, user }) => {
      if (verificationRequired) setEmailToConfirm(user.email);
    },
  });

  if (emailToConfirm) {
    return (
      <AuthLayout title="Check your email" description={`We sent a link to ${emailToConfirm}. Open it to confirm your address, then sign in.`}>
        <Button to={ROUTES.LOGIN} variant="primary" className="w-full">
          Go to sign in
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create account"
      description="This account is separate from your Bridge account."
      footer={
        <>
          Already have an account?{" "}
          <Link to={ROUTES.LOGIN} className="link">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormField control={control} name="name" as={TextField} label="Name" autoComplete="name" autoFocus />
        <FormField control={control} name="email" as={TextField} type="email" label="Email" autoComplete="email" />
        <FormField
          control={control}
          name="password"
          as={PasswordField}
          label="Password"
          hint="At least 8 characters. Do not use your Bridge password."
          autoComplete="new-password"
        />
        <FormField control={control} name="timezone" as={SelectField} label="Timezone" options={timezones} />
        <FormError control={control} />
        <Button type="submit" variant="primary" loading={formState.isSubmitting} className="w-full">
          Create account
        </Button>
      </form>
    </AuthLayout>
  );
}
