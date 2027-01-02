import { FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { StatusBadge } from "../../components/badges/Badge.jsx";
import { Button } from "../../components/buttons/Button.jsx";
import { Alert } from "../../components/feedback/Alert.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";
import { PageSkeleton } from "../../components/feedback/Skeleton.jsx";
import { Card } from "../../components/layout/Card.jsx";
import { DetailList } from "../../components/layout/DetailList.jsx";
import { PageHead } from "../../components/layout/PageHead.jsx";
import { CALL_STATUS, shownStatus, SUMMARY_STATUS } from "../../constants/badges.js";
import { ROUTES } from "../../constants/routes.js";
import { useFetch } from "../../hooks/useFetch.js";
import { fetchCall } from "../../redux/actions/callActions.js";
import { createSummary } from "../../redux/actions/summaryActions.js";
import { clearCurrentCall } from "../../redux/slices/callSlice.js";
import { DASH, formatCallTime, formatDate, formatDuration, formatInstant } from "../../utils/format.js";
import { CameraValue } from "../galleries/CameraValue.jsx";
import { CallActions } from "./CallActions.jsx";
import { CallStatusBadge } from "./CallStatusBadge.jsx";
import { MentionsCard, TranscriptCard } from "./TranscriptCards.jsx";

const ACTIVITY = { CALL_EDITED: "Call edited", CALL_SKIPPED: "Call skipped", CALL_LEFT: "Assistant left on request" };
const BRIDGE_PROBLEMS = ["LOGIN_EXPIRED", "VERIFICATION_REQUIRED", "INVALID_CREDENTIALS", "BRIDGE_NOT_CONNECTED"];

function CallAlerts({ call }) {
  if (call.timeIssue === "NONEXISTENT") {
    return (
      <Alert kind="warning" title="This time does not exist on this date">
        The clock change skips it. Choose another time to keep the call.
      </Alert>
    );
  }
  if (call.status === "NEEDS_LINK") {
    return (
      <Alert kind="warning" title="Needs link">
        Without a link this call is skipped at its start time.
      </Alert>
    );
  }
  if (BRIDGE_PROBLEMS.includes(call.reason)) {
    return (
      <Alert
        kind="error"
        title={call.reasonLabel}
        action={
          <Button size="sm" to={ROUTES.BRIDGE}>
            Reconnect Bridge
          </Button>
        }
      >
        Future calls need a working Bridge connection.
      </Alert>
    );
  }
  if (call.timeIssue === "AMBIGUOUS") {
    return <Alert kind="info">The clock change repeats this time. The first one is used.</Alert>;
  }
  return null;
}

// For a call that ended without a summary. It is written from the text that is already saved.
function CreateSummary({ call }) {
  const dispatch = useDispatch();
  const capability = useSelector((state) => state.bridge.config.data?.capabilities.summary);
  const hasText = useSelector((state) => state.calls.transcript.data?.parts.length > 0);
  const [isSending, setIsSending] = useState(false);
  if (!capability || !hasText || !call.allowedActions.includes("CREATE_SUMMARY")) return null;

  const send = async () => {
    setIsSending(true);
    await dispatch(createSummary(call.id));
    setIsSending(false);
  };
  return (
    <div className="mt-3">
      <Button size="sm" icon={FileText} loading={isSending} disabled={!capability.available} onClick={send}>
        Create summary
      </Button>
      <p className="mt-2 text-[13px] text-ink-2">{capability.reason ?? "The text of this call (never the sound) is sent to Groq, an AI service."}</p>
    </div>
  );
}

function SummaryCard({ call }) {
  const { status, reasonLabel } = call.summary;
  const texts = {
    OFF: "No summary was requested for this call.",
    PENDING: call.leftAt ? "The summary is about to be written." : "The summary is written after the call.",
    GENERATING: "The summary is being written.",
    READY: "The summary is ready.",
    UNAVAILABLE: reasonLabel ?? "There is no summary for this call.",
    FAILED: reasonLabel ?? "The summary could not be created.",
  };
  return (
    <Card title="Summary" action={<StatusBadge map={SUMMARY_STATUS} status={status} />}>
      <p className="text-ink-2">{texts[status]}</p>
      {status === "READY" && (
        <Link to={ROUTES.SUMMARY(call.id)} className="link mt-3 inline-block">
          View summary
        </Link>
      )}
      <CreateSummary call={call} />
    </Card>
  );
}

function CallDetail({ id }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: call, error } = useSelector((state) => state.calls.current);
  const reload = useFetch(fetchCall, { id });
  useEffect(
    () => () => {
      dispatch(clearCurrentCall());
    },
    [dispatch],
  );

  if (error) {
    return (
      <Card>
        <ErrorState error={error} onRetry={reload} backTo={ROUTES.CALLS} backLabel="Meeting History" />
      </Card>
    );
  }
  if (!call) return <PageSkeleton />;

  const instant = (value) => formatInstant(value, call.timezone);
  const ownSettings = [
    call.overrides.link && "link",
    call.overrides.time && "time",
    call.overrides.summary && "summary setting",
  ].filter(Boolean);

  return (
    <>
      <PageHead
        title={call.meetingName}
        badge={<CallStatusBadge call={call} />}
        description={`${formatDate(call.localDate)}, ${formatCallTime(call)}`}
        actions={
          <CallActions
            call={call}
            isEditing={searchParams.get("action") === "edit"}
            onEditClosed={() => setSearchParams({}, { replace: true, preventScrollReset: true })}
            onDeleted={() => navigate(ROUTES.CALLS, { replace: true })}
          />
        }
      />
      <div className="space-y-5">
        <CallAlerts call={call} />
        <div className="grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
          <div className="min-w-0 space-y-5">
            <Card title="Call">
              <DetailList
                items={[
                  { label: "Result", value: call.reasonLabel ?? CALL_STATUS[shownStatus(call)].label },
                  { label: "Assistant connected", value: formatDuration(call.connectedSeconds) },
                  { label: "Planned start", value: instant(call.startAt) },
                  { label: "Planned end", value: instant(call.endAt) },
                  { label: "Joined", value: instant(call.joinedAt) },
                  { label: "Left", value: instant(call.leftAt) },
                  call.rejoinAt && { label: "Joins again", value: instant(call.rejoinAt) },
                  { label: "Reconnect attempts", value: call.reconnectAttempts },
                  { label: "Meeting link", value: call.maskedLink ? <span className="mono">{call.maskedLink}</span> : DASH },
                  { label: "Microphone", value: call.microphone ? "On" : "Off" },
                  { label: "Camera", value: <CameraValue of={call} /> },
                  ownSettings.length > 0 && { label: "Different from the schedule", value: ownSettings.join(", ") },
                ]}
              />
              <p className="mt-5 border-t border-border pt-4 text-[13px] text-ink-2">
                These times describe the connection of the assistant. They do not show that you attended.{" "}
                <Link to={ROUTES.SCHEDULE(call.scheduleId)} className="link">
                  View schedule
                </Link>
              </p>
            </Card>
            <TranscriptCard call={call} />
          </div>
          <div className="space-y-5">
            <MentionsCard call={call} />
            <SummaryCard call={call} />
            {call.connections.length > 0 && (
              <Card title="Connections" description={call.connections.length > 1 ? "The connection was interrupted." : undefined}>
                <ol className="space-y-3">
                  {call.connections.map(({ connectedAt, disconnectedAt }) => (
                    <li key={connectedAt}>
                      <p>{instant(connectedAt)}</p>
                      <p className="text-ink-2">{disconnectedAt ? `until ${instant(disconnectedAt)}` : "still connected"}</p>
                    </li>
                  ))}
                </ol>
              </Card>
            )}
            {call.activity.length > 0 && (
              <Card title="Your changes">
                <ol className="space-y-3">
                  {call.activity.map(({ action, createdAt }) => (
                    <li key={`${action}-${createdAt}`}>
                      <p>{ACTIVITY[action] ?? action}</p>
                      <p className="text-ink-2">{instant(createdAt)}</p>
                    </li>
                  ))}
                </ol>
              </Card>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

// A new address is a new page: nothing of the previous call stays visible.
export default function CallDetailPage() {
  const { id } = useParams();
  return <CallDetail key={id} id={id} />;
}
