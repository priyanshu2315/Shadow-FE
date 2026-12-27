import { Button } from "../../components/buttons/Button.jsx";
import { Alert } from "../../components/feedback/Alert.jsx";
import { Skeleton } from "../../components/feedback/Skeleton.jsx";
import { ConfirmModal } from "../../components/modals/ConfirmModal.jsx";
import { useLocalFetch } from "../../hooks/useLocalFetch.js";
import { fetchImpact } from "../../redux/actions/bridgeActions.js";
import { formatCallTime, plural } from "../../utils/format.js";

const NO_ARGUMENTS = {};

// Asks for confirmation and shows which schedules and calls are affected.
export function ImpactModal({ children, ...props }) {
  const { data, error, loading, reload } = useLocalFetch(fetchImpact, NO_ARGUMENTS);
  return (
    <ConfirmModal {...props} disabled={!data}>
      {children}
      {loading && <Skeleton className="h-5 w-3/4" />}
      {error && !loading && (
        <Alert
          kind="error"
          action={
            <Button size="sm" onClick={reload}>
              Try again
            </Button>
          }
        >
          {error.message}
        </Alert>
      )}
      {data && (
        <p>
          Affected: <strong className="text-ink">{plural(data.affectedSchedules, "active schedule")}</strong> with{" "}
          <strong className="text-ink">{plural(data.upcomingCalls, "planned call")}</strong>.
        </p>
      )}
      {data?.activeCall && (
        <Alert kind="warning" title="A call is running now">
          {data.activeCall.meetingName}, {formatCallTime(data.activeCall)}
        </Alert>
      )}
    </ConfirmModal>
  );
}
