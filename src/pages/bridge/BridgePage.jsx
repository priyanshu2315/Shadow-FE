import { CalendarPlus } from "lucide-react";
import { useState } from "react";
import { useSelector } from "react-redux";
import { StatusBadge } from "../../components/badges/Badge.jsx";
import { Button } from "../../components/buttons/Button.jsx";
import { Alert } from "../../components/feedback/Alert.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";
import { PageSkeleton } from "../../components/feedback/Skeleton.jsx";
import { Card } from "../../components/layout/Card.jsx";
import { DetailList } from "../../components/layout/DetailList.jsx";
import { PageHead } from "../../components/layout/PageHead.jsx";
import { CONNECTION_STATUS } from "../../constants/badges.js";
import { ROUTES } from "../../constants/routes.js";
import { useAuth } from "../../hooks/useAuth.js";
import { useFetch } from "../../hooks/useFetch.js";
import { useModal } from "../../hooks/useModal.js";
import { disconnectBridge, fetchBridgeConfig, fetchConnection } from "../../redux/actions/bridgeActions.js";
import { formatInstant, plural } from "../../utils/format.js";
import { notify } from "../../utils/notify.js";
import { BridgeForm } from "./BridgeForm.jsx";
import { ImpactModal } from "./ImpactModal.jsx";

const FACTS = [
  "Shadow signs in to Bridge with your account and joins the calls that you schedule, at the times you choose.",
  "The assistant joins with microphone and camera off. Its connection is no proof that you attended.",
  "You can disconnect at any time. This deletes the saved password and pauses all schedules.",
];

function ConnectionDetails({ connection, onEdit, onDisconnect }) {
  const { user } = useAuth();
  return (
    <div className="space-y-5">
      <DetailList
        items={[
          { label: "Account", value: <span className="mono">{connection.maskedIdentifier}</span> },
          { label: "Last checked", value: formatInstant(connection.lastVerifiedAt, user.timezone) },
        ]}
      />
      <div className="flex flex-wrap gap-2">
        <Button to={ROUTES.SCHEDULE_NEW} variant="primary" icon={CalendarPlus}>
          Create Scheduler
        </Button>
        <Button onClick={onEdit}>Reconnect or replace</Button>
        <Button variant="danger" onClick={onDisconnect}>
          Disconnect
        </Button>
      </div>
    </div>
  );
}

export default function BridgePage() {
  const { config, connection } = useSelector((state) => state.bridge);
  const reload = useFetch(fetchConnection);
  const reloadConfig = useFetch(fetchBridgeConfig);
  const [isEditing, setIsEditing] = useState(false);
  const disconnectModal = useModal();

  const error = connection.error ?? config.error;
  const status = connection.data?.status;
  const isNew = status === "NOT_CONNECTED";
  const needsAttention = status === "NEEDS_ATTENTION";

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
        <Card title={isNew ? "Your Bridge account" : "Connection"} action={<StatusBadge map={CONNECTION_STATUS} status={status} />}>
          <div className="space-y-5">
            {needsAttention && (
              <Alert kind="warning" title="Reconnect Bridge">
                {connection.data.reasonLabel}. Calls cannot be joined until you save working details.
              </Alert>
            )}
            {!isNew && !isEditing && (
              <ConnectionDetails
                connection={connection.data}
                onEdit={() => setIsEditing(true)}
                onDisconnect={() => disconnectModal.open()}
              />
            )}
            {(isNew || isEditing) && (
              <BridgeForm
                config={config.data}
                isConnected={!isNew}
                onCancel={isEditing ? () => setIsEditing(false) : undefined}
                onSaved={() => {
                  setIsEditing(false);
                  notify.success("Bridge connected");
                }}
              />
            )}
          </div>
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
        description={isNew ? "One step before your first schedule: tell Shadow which Bridge account to use." : undefined}
      />
      {renderBody()}
      {disconnectModal.isOpen && (
        <ImpactModal
          danger
          title="Disconnect Bridge?"
          confirmLabel="Disconnect"
          action={disconnectBridge}
          onClose={disconnectModal.close}
          onDone={({ pausedSchedules }) => notify.success(`Bridge disconnected. ${plural(pausedSchedules, "schedule")} paused.`)}
        >
          <p>
            A running call ends now, the saved password is deleted and all schedules are paused. After connecting again, resume each
            schedule yourself.
          </p>
        </ImpactModal>
      )}
    </>
  );
}
