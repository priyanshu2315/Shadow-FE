import { useDispatch } from "react-redux";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "../../components/buttons/Button.jsx";
import { Alert } from "../../components/feedback/Alert.jsx";
import { FormError } from "../../components/forms/FormError.jsx";
import { FormField } from "../../components/forms/FormField.jsx";
import { PasswordField } from "../../components/inputs/PasswordField.jsx";
import { AuthLayout } from "../../components/layout/AuthLayout.jsx";
import { ROUTES } from "../../constants/routes.js";
import { useAppForm } from "../../hooks/useAppForm.js";
import { resetPassword } from "../../redux/actions/authActions.js";
import { sessionEnded } from "../../redux/sessionEnded.js";
import { notify } from "../../utils/notify.js";
import { resetPasswordSchema } from "../../validation/authSchema.js";

export default function ResetPasswordPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const { control, formState, submit } = useAppForm({
    schema: resetPasswordSchema,
    defaultValues: { password: "", repeatPassword: "" },
  });

  const onSubmit = submit(resetPassword, {
    prepare: ({ password }) => ({ token, password }),
    onSuccess: () => {
      // The API has ended all sessions, also one that may be open in this browser.
      dispatch(sessionEnded({ signedOut: true }));
      notify.success("Password changed. Sign in with your new password.");
      navigate(ROUTES.LOGIN, { replace: true });
    },
  });

  return (
    <AuthLayout
      title="Choose a new password"
      footer={
        <Link to={ROUTES.FORGOT_PASSWORD} className="link">
          Ask for a new link
        </Link>
      }
    >
      {token ? (
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <FormField
            control={control}
            name="password"
            as={PasswordField}
            label="New password"
            hint="At least 8 characters. You will be signed out everywhere."
            autoComplete="new-password"
            autoFocus
          />
          <FormField control={control} name="repeatPassword" as={PasswordField} label="Repeat new password" autoComplete="new-password" />
          <FormError control={control} />
          <Button type="submit" variant="primary" loading={formState.isSubmitting} className="w-full">
            Change password
          </Button>
        </form>
      ) : (
        <Alert kind="error">This link is incomplete. Open the link in the email again.</Alert>
      )}
    </AuthLayout>
  );
}
