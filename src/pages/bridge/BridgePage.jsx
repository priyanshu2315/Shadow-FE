import { CalendarPlus } from "lucide-react";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { Badge, StatusBadge } from "../../components/badges/Badge.jsx";
import { Button } from "../../components/buttons/Button.jsx";
import { Alert } from "../../components/feedback/Alert.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";
import { PageSkeleton } from "../../components/feedback/Skeleton.jsx";
import { Card } from "../../components/layout/Card.jsx";
import { BridgeNotice } from "../../components/layout/BridgeNotice.jsx";
import { DetailList } from "../../components/layout/DetailList.jsx";
import { PageHead } from "../../components/layout/PageHead.jsx";
import { CONNECTION_STATUS } from "../../constants/badges.js";
import { attentionMessage, LIVE_CHECK, serviceProblem } from "../../constants/bridge.js";
import { ROUTES } from "../../constants/routes.js";
import { useAuth } from "../../hooks/useAuth.js";
import { useFetch } from "../../hooks/useFetch.js";
import { useModal } from "../../hooks/useModal.js";
import { checkConnection, disconnectBridge, fetchBridgeConfig, fetchConnection } from "../../redux/actions/bridgeActions.js";
import { formatInstant, plural } from "../../utils/format.js";
import { notify } from "../../utils/notify.js";
import { BridgeForm } from "./BridgeForm.jsx";
import { ImpactModal } from "./ImpactModal.jsx";

const FACTS = [
  "Shadow connects to Bridge with your agent token and joins the calls that you schedule, at the times you choose.",
  "The assistant takes part as a disclosed agent, with microphone and camera off. If you choose a photo gallery, it shows your photos with the label “AGENT”. Its connection is no proof that you attended.",
  "It writes down what is said while it is in a call, on the Shadow server. Only you can read the text. The sound itself is not saved.",
  "It leaves when it hears your name, if you turn on name alerts in the settings.",
  "The token is stored encrypted and never shown again.",
  "You can disconnect at any time. This deletes the saved connection and pauses all schedules.",
];

// Both send a new token to the same endpoint. Only the wording differs.
const EDIT_MODES = {
  REPLACE: { title: "Replace Token", confirmTitle: "Replace the Bridge token?" },
  RECONNECT: { title: "Reconnect Bridge", confirmTitle: "Reconnect Bridge?" },
};

// Checks the saved token, so nobody has to paste it again.
function useConnectionCheck() {
  const dispatch = useDispatch();
  const [isChecking, setIsChecking] = useState(false);
  const [result, setResult] = useState(null);
  const check = async () => {
    setIsChecking(true);
    setResult(null);
    const { payload, error } = await dispatch(checkConnection());
    setIsChecking(false);
    if (error) setResult({ kind: "error", text: payload.message });
    // A token that no longer works changes the status, and the page then says what to do.
    else if (payload.status === "CONNECTED") setResult({ kind: "success", text: "The saved token works. Shadow can connect to Bridge." });
  };
  return { check, isChecking, result };
}

function ConnectionDetails({ connection, disabled, onEdit, onDisconnect }) {
  const { user } = useAuth();
  const tokenSavedAt = useSelector((state) => state.bridge.tokenSavedAt);
  const isLive = useSelector((state) => state.bridge.config.data.mode === "LIVE");
  // Live connections always use a token. In simulation older ones may not, and the API does not tell:
  // it is certain only for a token that was saved since the app was opened.
  const usesToken = isLive || (tokenSavedAt !== null && tokenSavedAt === connection.lastVerifiedAt);
  const needsAttention = connection.status === "NEEDS_ATTENTION";
  const { check, isChecking, result } = useConnectionCheck();
  const reconnect = (
    <Button variant={needsAttention ? "primary" : "secondary"} disabled={isChecking} onClick={() => onEdit("RECONNECT")}>
      Reconnect Bridge
    </Button>
  );
  return (
    <div className="space-y-5">
      {needsAttention && (
        <Alert kind="warning" title={connection.reasonLabel ?? "Reconnect Bridge"} action={reconnect}>
          {attentionMessage(connection.reason)}
        </Alert>
      )}
      <DetailList
        items={[
          {
            label: usesToken ? "Agent identifier" : "Connected as",
            value: <span className="mono">{connection.maskedIdentifier}</span>,
          },
          { label: "Last verified", value: formatInstant(connection.lastVerifiedAt, user.timezone) },
          { label: "Authentication method", value: usesToken ? "Agent Token" : "Saved Bridge connection" },
        ]}
      />
      {result && <Alert kind={result.kind}>{result.text}</Alert>}
      {isChecking && isLive && (
        <p role="status" className="text-ink-2">
          {LIVE_CHECK}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button onClick={check} loading={isChecking} disabled={disabled}>
          Test Connection
        </Button>
        <Button disabled={isChecking} onClick={() => onEdit("REPLACE")}>
          Replace Token
        </Button>
        {!needsAttention && reconnect}
        <Button variant="danger" disabled={isChecking} onClick={onDisconnect}>
          Disconnect Bridge
        </Button>
      </div>
    </div>
  );
}

export default function BridgePage() {
  const navigate = useNavigate();
  const { state: locationState } = useLocation();
  const { config, connection } = useSelector((state) => state.bridge);
  const reload = useFetch(fetchConnection);
  const reloadConfig = useFetch(fetchBridgeConfig);
  const [editMode, setEditMode] = useState(null);
  const disconnectModal = useModal();

  const error = connection.error ?? config.error;
  const status = connection.data?.status;
  const isNew = status === "NOT_CONNECTED";
  const mode = isNew ? undefined : EDIT_MODES[editMode];

  const saved = () => {
    setEditMode(null);
    notify.success("Bridge connected");
    if (locationState?.isOnboarding) navigate(ROUTES.DASHBOARD, { replace: true });
  };

  const renderBody = () => {
    if (error) {
      return (
        <Card>
          <ErrorState
            error={error}
            onRetry={() => {
              reload();
              reloadConfig();
            }}
          />
        </Card>
      );
    }
    if (!connection.data || !config.data) return <PageSkeleton />;
    return (
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
        <Card
          title={isNew ? "Your Bridge agent" : (mode?.title ?? "Connection")}
          action={
            <div className="flex flex-wrap gap-2">
              {config.data.isSimulation && <Badge variant="amber">Simulation</Badge>}
              <StatusBadge map={CONNECTION_STATUS} status={status} dot />
            </div>
          }
        >
          {isNew || mode ? (
            <BridgeForm
              config={config.data}
              confirmTitle={mode?.confirmTitle}
              disabled={serviceProblem(config.data)?.blocksToken}
              onCancel={mode && (() => setEditMode(null))}
              onSaved={saved}
            />
          ) : (
            <ConnectionDetails
              connection={connection.data}
              disabled={serviceProblem(config.data)?.blocksToken}
              onEdit={setEditMode}
              onDisconnect={() => disconnectModal.open()}
            />
          )}
        </Card>
        <Card title="How Shadow uses it">
          <ul className="list-disc space-y-2.5 pl-4 text-ink-2">
            {FACTS.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
        </Card>
      </div>
    );
  };

  return (
    <>
      <PageHead
        title={isNew ? "Connect Bridge" : "Bridge Integration"}
        description={isNew ? "Connect your Bridge agent to let Shadow attend scheduled meetings on your behalf." : undefined}
        actions={
          status === "CONNECTED" && (
            <Button to={ROUTES.SCHEDULE_NEW} variant="primary" icon={CalendarPlus}>
              Create Scheduler
            </Button>
          )
        }
      />
      <BridgeNotice className="mb-5" />
      {renderBody()}
      {disconnectModal.isOpen && (
        <ImpactModal
          danger
          title="Disconnect Bridge?"
          confirmLabel="Disconnect Bridge"
          action={disconnectBridge}
          onClose={disconnectModal.close}
          onDone={({ pausedSchedules }) => notify.success(`Bridge disconnected. ${plural(pausedSchedules, "schedule")} paused.`)}
          // Disconnected elsewhere in the meantime: the page reloads and shows the form.
          closesOn="BRIDGE_NOT_CONNECTED"
        >
          <p>
            This removes the saved connection, ends a running call now and pauses all active schedules. Connecting again does not resume
            them: resume each schedule yourself.
          </p>
        </ImpactModal>
      )}
    </>
  );
}
