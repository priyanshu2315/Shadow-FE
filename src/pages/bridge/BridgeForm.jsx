import { useCallback, useEffect, useState } from "react";
import { Button } from "../../components/buttons/Button.jsx";
import { Alert } from "../../components/feedback/Alert.jsx";
import { FormError } from "../../components/forms/FormError.jsx";
import { FormField } from "../../components/forms/FormField.jsx";
import { TokenField } from "../../components/inputs/TokenField.jsx";
import { DetailList } from "../../components/layout/DetailList.jsx";
import { useAppForm } from "../../hooks/useAppForm.js";
import { saveConnection, testConnection } from "../../redux/actions/bridgeActions.js";
import { bridgeSchema } from "../../validation/bridgeSchema.js";
import { ImpactModal } from "./ImpactModal.jsx";

function SimulationPanel({ testAgentToken, disabled, onUse }) {
  return (
    <Alert
      kind="info"
      title="Simulation mode"
      action={
        testAgentToken && (
          <Button size="sm" disabled={disabled} onClick={() => onUse(testAgentToken)}>
            Use Demo Token
          </Button>
        )
      }
    >
      No real Bridge meeting will be joined. Use the demo token and do not enter a real Bridge token.
    </Alert>
  );
}

function LivePanel() {
  return (
    <Alert kind="info" title="Shadow joins as a visible agent">
      Everyone in the meeting can see it. Use the dedicated agent token from Bridge. A personal token is not accepted.
    </Alert>
  );
}

const LIVE_CHECK = "Bridge checks the token. This can take up to 30 seconds.";

// Connects, reconnects or replaces. `confirmTitle`: a connection exists, so show the effect first.
// `disabled`: the server cannot check tokens.
// The agent token lives only in this form. It is emptied after saving and when the form goes away.
export function BridgeForm({ config, confirmTitle, disabled = false, onSaved, onCancel }) {
  const [running, setRunning] = useState(null);
  const [isVerified, setIsVerified] = useState(false);
  const [canRetry, setCanRetry] = useState(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const { control, handleSubmit, getValues, setValue, setFocus, clearErrors, submit } = useAppForm({
    schema: bridgeSchema,
    defaultValues: { agentToken: "" },
  });

  // Actions carry this function, not the token: Redux DevTools would record the token.
  const readToken = useCallback(() => getValues("agentToken"), [getValues]);
  useEffect(() => () => setValue("agentToken", ""), [setValue]);

  // Another token was never tested, and an error belongs to the token that caused it.
  const forgetResult = () => {
    setIsVerified(false);
    setCanRetry(null);
    clearErrors("root.server");
  };
  const fill = (token) => {
    setValue("agentToken", token);
    clearErrors();
    forgetResult();
  };
  const saved = () => {
    fill("");
    onSaved();
  };

  const run = (name, handler) => async (event) => {
    setRunning(name);
    forgetResult();
    await handler(event);
    setRunning(null);
  };
  const send = (name, thunk, onSuccess) =>
    submit(thunk, {
      prepare: () => readToken,
      onSuccess,
      // Trying again does not help when Bridge shows no agent, and the number of checks is limited.
      onError: ({ status, code }) => setCanRetry((status === 0 || status >= 500) && code !== "BRIDGE_NOT_READY" ? name : null),
    });

  const test = run("test", send("test", testConnection, ({ verified }) => setIsVerified(verified)));
  const save = run("save", confirmTitle ? handleSubmit(() => setIsConfirming(true)) : send("save", saveConnection, saved));
  const isBusy = running !== null;
  const isLocked = isBusy || disabled;

  return (
    <form onSubmit={save} noValidate className="space-y-4">
      {config.isSimulation ? <SimulationPanel testAgentToken={config.testAgentToken} disabled={isLocked} onUse={fill} /> : <LivePanel />}
      <DetailList items={[{ label: "Bridge address", value: <span className="mono">{config.bridgeOrigin}</span> }]} />
      <FormField
        control={control}
        name="agentToken"
        as={TokenField}
        label="Bridge Agent Token"
        placeholder="Paste your Bridge agent token"
        hint="Your agent token authorizes Shadow to connect to Bridge and participate in scheduled meetings as your disclosed assistant."
        locked={isLocked}
        onValueChange={forgetResult}
        onClear={() => {
          fill("");
          setFocus("agentToken");
        }}
      />
      <FormError
        control={control}
        action={
          canRetry && (
            <Button size="sm" onClick={canRetry === "test" ? test : save}>
              Try again
            </Button>
          )
        }
      />
      {isVerified && <Alert kind="success">Bridge accepted this token. It is not saved yet: choose “Save Connection” to use it.</Alert>}
      {isBusy && !isConfirming && !config.isSimulation && (
        <p role="status" className="text-ink-2">
          {LIVE_CHECK}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="primary" loading={running === "save"} disabled={isLocked}>
          Save Connection
        </Button>
        <Button onClick={test} loading={running === "test"} disabled={isLocked}>
          Test Connection
        </Button>
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
      {isConfirming && (
        <ImpactModal
          title={confirmTitle}
          confirmLabel="Save Connection"
          action={() => saveConnection(readToken)}
          onDone={saved}
          onClose={() => setIsConfirming(false)}
        >
          <p>From now on all calls use the new token. Schedules stay as they are, and paused schedules stay paused.</p>
          {!config.isSimulation && <p>{LIVE_CHECK}</p>}
        </ImpactModal>
      )}
    </form>
  );
}
