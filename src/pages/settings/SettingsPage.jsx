import { useMemo } from "react";
import { useSelector } from "react-redux";
import { Button } from "../../components/buttons/Button.jsx";
import { FormError } from "../../components/forms/FormError.jsx";
import { FormField } from "../../components/forms/FormField.jsx";
import { PasswordField } from "../../components/inputs/PasswordField.jsx";
import { SelectField } from "../../components/inputs/SelectField.jsx";
import { SwitchField } from "../../components/inputs/SwitchField.jsx";
import { TextField } from "../../components/inputs/TextField.jsx";
import { Card } from "../../components/layout/Card.jsx";
import { DetailList } from "../../components/layout/DetailList.jsx";
import { PageHead } from "../../components/layout/PageHead.jsx";
import { timezoneOptions } from "../../constants/options.js";
import { useAppForm } from "../../hooks/useAppForm.js";
import { useAuth } from "../../hooks/useAuth.js";
import { changePassword, updateMe } from "../../redux/actions/authActions.js";
import { notify } from "../../utils/notify.js";
import { notificationSettingsSchema, passwordSchema, profileSchema } from "../../validation/settingsSchema.js";
import { NameAlertForm } from "./NameAlertForm.jsx";

const nothing = () => {};

function SaveButton({ formState, children = "Save changes" }) {
  return (
    <Button type="submit" variant="primary" loading={formState.isSubmitting} disabled={!formState.isDirty}>
      {children}
    </Button>
  );
}

function ProfileForm({ user }) {
  const timezones = useMemo(() => timezoneOptions(user.timezone), [user.timezone]);
  const { control, formState, reset, submit } = useAppForm({
    schema: profileSchema,
    defaultValues: { name: user.name, timezone: user.timezone },
  });
  const onSubmit = submit(updateMe, {
    onSuccess: ({ name, timezone }) => {
      reset({ name, timezone });
      notify.saved("Profile");
    },
  });
  return (
    <Card title="Profile">
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <DetailList items={[{ label: "Email", value: user.email }]} />
        <FormField control={control} name="name" as={TextField} label="Name" autoComplete="name" />
        <FormField
          control={control}
          name="timezone"
          as={SelectField}
          label="Timezone"
          options={timezones}
          hint="Used for new schedules and for “today” on the dashboard. Existing schedules keep their own timezone."
        />
        <FormError control={control} />
        <SaveButton formState={formState} />
      </form>
    </Card>
  );
}

function NotificationForm({ user }) {
  const capabilities = useSelector((state) => state.bridge.config.data?.capabilities);
  const { control, formState, reset, submit } = useAppForm({
    schema: notificationSettingsSchema,
    defaultValues: { notifyOnCompletion: user.notifyOnCompletion, notifyOnFailure: user.notifyOnFailure },
  });
  const onSubmit = submit(updateMe, {
    onSuccess: ({ notifyOnCompletion, notifyOnFailure }) => {
      reset({ notifyOnCompletion, notifyOnFailure });
      notify.saved("Notification settings");
    },
  });
  return (
    <Card title="Notifications" description="These are the defaults for new schedules. Existing schedules keep their own.">
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <div className="-mt-3 divide-y divide-border">
          <FormField control={control} name="notifyOnCompletion" as={SwitchField} label="When a call is completed" hint="In Shadow and by email." />
          <FormField control={control} name="notifyOnFailure" as={SwitchField} label="When a call fails" hint="In Shadow and by email." />
          {capabilities && !capabilities.mobileAlerts.available && (
            <SwitchField label="Alerts on my phone" hint={capabilities.mobileAlerts.reason} value={false} onChange={nothing} disabled />
          )}
        </div>
        <FormError control={control} />
        <SaveButton formState={formState} />
      </form>
    </Card>
  );
}

const EMPTY_PASSWORDS = { currentPassword: "", newPassword: "", repeatPassword: "" };

function PasswordForm() {
  const { control, formState, reset, submit } = useAppForm({ schema: passwordSchema, defaultValues: EMPTY_PASSWORDS });
  const onSubmit = submit(changePassword, {
    prepare: ({ currentPassword, newPassword }) => ({ currentPassword, newPassword }),
    onSuccess: () => {
      reset(EMPTY_PASSWORDS);
      notify.success("Password changed. Other devices are signed out.");
    },
  });
  return (
    <Card title="Password" description="The password of your Shadow account, not of Bridge.">
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormField control={control} name="currentPassword" as={PasswordField} label="Current password" autoComplete="current-password" />
        <FormField control={control} name="newPassword" as={PasswordField} label="New password" hint="At least 8 characters." autoComplete="new-password" />
        <FormField control={control} name="repeatPassword" as={PasswordField} label="Repeat new password" autoComplete="new-password" />
        <FormError control={control} />
        <SaveButton formState={formState}>Change password</SaveButton>
      </form>
    </Card>
  );
}

export default function SettingsPage() {
  const { user } = useAuth();
  const nameMentions = useSelector((state) => state.bridge.config.data?.capabilities.nameMentions);
  return (
    <>
      <PageHead title="Settings" />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <ProfileForm user={user} />
        <NotificationForm user={user} />
        {nameMentions && <NameAlertForm user={user} unavailableReason={nameMentions.reason} />}
        <PasswordForm />
      </div>
    </>
  );
}
