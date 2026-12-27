import { useState } from "react";
import { useDispatch } from "react-redux";
import { Button } from "../../components/buttons/Button.jsx";
import { Alert } from "../../components/feedback/Alert.jsx";
import { FormError } from "../../components/forms/FormError.jsx";
import { FormField } from "../../components/forms/FormField.jsx";
import { PasswordField } from "../../components/inputs/PasswordField.jsx";
import { TextField } from "../../components/inputs/TextField.jsx";
import { DetailList } from "../../components/layout/DetailList.jsx";
import { useAppForm } from "../../hooks/useAppForm.js";
import { saveConnection, testConnection } from "../../redux/actions/bridgeActions.js";
import { bridgeSchema } from "../../validation/bridgeSchema.js";
import { ImpactModal } from "./ImpactModal.jsx";

// Connects, reconnects or replaces. `isConnected`: show the effect on upcoming calls first.
export function BridgeForm({ config, isConnected, onSaved, onCancel }) {
  const dispatch = useDispatch();
  const [isVerified, setIsVerified] = useState(false);
  const [toConfirm, setToConfirm] = useState(null);
  const { control, handleSubmit, formState, setValue, setError, reset, submit } = useAppForm({
    schema: bridgeSchema,
    defaultValues: { identifier: "", password: "" },
  });

  // The identifier stays, the password has to be typed again.
  const clearPassword = () => {
    setIsVerified(false);
    setValue("password", "");
  };
  const saved = () => {
    reset({ identifier: "", password: "" });
    onSaved();
  };

  const test = submit(testConnection, { onSuccess: () => setIsVerified(true), onError: clearPassword });

  const save = handleSubmit(async (values) => {
    if (isConnected) {
      setToConfirm(values);
      return;
    }
    const result = await dispatch(saveConnection(values));
    if (saveConnection.fulfilled.match(result)) return saved();
    clearPassword();
    setError("root.server", { message: result.payload.message });
  });

  // A changed field was never tested.
  const invalidate = () => setIsVerified(false);
  const { testPasswords } = config;

  return (
    <form onSubmit={save} noValidate className="space-y-4">
      <DetailList items={[{ label: "Bridge address", value: <span className="mono">{config.bridgeOrigin}</span> }]} />
      <FormField
        control={control}
        name="identifier"
        as={TextField}
        label="Employee ID or email"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        onValueChange={invalidate}
      />
      <FormField
        control={control}
        name="password"
        as={PasswordField}
        label="Bridge password"
        hint="Sent only to Shadow, stored encrypted and never shown again."
        autoComplete="new-password"
        onValueChange={invalidate}
      />
      {testPasswords && (
        <Alert kind="info" title="Test passwords in the simulation">
          Any employee ID works. <span className="mono">{testPasswords.valid}</span> connects,{" "}
          <span className="mono">{testPasswords.verificationRequired}</span> asks for extra verification and{" "}
          <span className="mono">{testPasswords.unavailable}</span> plays an outage. Do not enter your real password.
        </Alert>
      )}
      <FormError control={control} />
      {isVerified && <Alert kind="success">Bridge accepted these details. Save the connection to use it.</Alert>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="primary" loading={formState.isSubmitting}>
          Save connection
        </Button>
        <Button onClick={test} disabled={formState.isSubmitting}>
          Test connection
        </Button>
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
      {toConfirm && (
        <ImpactModal
          title="Use these Bridge details?"
          confirmLabel="Save connection"
          action={() => saveConnection(toConfirm)}
          onDone={saved}
          onClose={() => setToConfirm(null)}
        >
          <p>From now on all calls use this account. Your schedules stay as they are.</p>
        </ImpactModal>
      )}
    </form>
  );
}
