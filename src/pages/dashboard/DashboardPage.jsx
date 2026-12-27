import { CalendarClock, CalendarDays, CalendarPlus, Link2, PauseCircle } from "lucide-react";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { StatusBadge } from "../../components/badges/Badge.jsx";
import { Button } from "../../components/buttons/Button.jsx";
import { Alert } from "../../components/feedback/Alert.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";
import { PageSkeleton } from "../../components/feedback/Skeleton.jsx";
import { BridgeNotice } from "../../components/layout/BridgeNotice.jsx";
import { Card } from "../../components/layout/Card.jsx";
import { KpiCard, KpiGrid } from "../../components/layout/KpiCard.jsx";
import { PageHead } from "../../components/layout/PageHead.jsx";
import { CALL_STATUS, CONNECTION_STATUS } from "../../constants/badges.js";
import { attentionMessage } from "../../constants/bridge.js";
import { ROUTES } from "../../constants/routes.js";
import { useAuth } from "../../hooks/useAuth.js";
import { useFetch } from "../../hooks/useFetch.js";
import { fetchDashboard } from "../../redux/actions/dashboardActions.js";
import { formatCallTime, formatDate, formatInstant } from "../../utils/format.js";
import { CallActions } from "../calls/CallActions.jsx";

// There is no live event when the background service stops, so ask again from time to time.
const RELOAD_EVERY_MS = 60_000;

// One line per call, with the next step beside it.
const CallRow = ({ call, detail, children }) => (
  <li className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
    <div className="min-w-0">
      <Link to={ROUTES.CALL(call.id)} className="link">
        {call.meetingName}
      </Link>
      <p className="text-[13px] text-ink-2">{detail ?? `${formatDate(call.localDate)}, ${formatCallTime(call)}`}</p>
    </div>
    <div className="flex flex-wrap items-center gap-2">{children}</div>
  </li>
);

const ListCard = ({ title, items, empty, action, children }) => (
  <Card title={title} action={action}>
    {items.length === 0 ? <p className="text-ink-2">{empty}</p> : <ul className="divide-y divide-border">{items.map(children)}</ul>}
  </Card>
);

function ConnectionCard({ connection, timezone }) {
  const isConnected = connection.status === "CONNECTED";
  const needsAttention = connection.status === "NEEDS_ATTENTION";
  return (
    <Card title="Bridge connection" action={<StatusBadge map={CONNECTION_STATUS} status={connection.status} />}>
      {connection.maskedIdentifier && <p className="mono">{connection.maskedIdentifier}</p>}
      {needsAttention && connection.reasonLabel && <p className="font-medium">{connection.reasonLabel}</p>}
      <p className="text-ink-2">
        {isConnected
          ? `Last checked ${formatInstant(connection.lastVerifiedAt, timezone)}`
          : needsAttention
            ? attentionMessage(connection.reason)
            : "Connect your Bridge agent to let Shadow attend scheduled meetings on your behalf."}
      </p>
      <Button to={ROUTES.BRIDGE} size="sm" variant={isConnected ? "secondary" : "primary"} className="mt-4">
        {isConnected ? "Manage" : needsAttention ? "Reconnect Bridge" : "Connect Bridge"}
      </Button>
    </Card>
  );
}

function NextCallCard({ call }) {
  return (
    <Card title="Next call" action={call && <StatusBadge map={CALL_STATUS} status={call.status} />}>
      {call ? (
        <>
          <Link to={ROUTES.CALL(call.id)} className="font-display text-lg font-semibold hover:text-blue">
            {call.meetingName}
          </Link>
          <p className="mt-1 mb-4 text-ink-2">
            {formatDate(call.localDate)}, {formatCallTime(call)}
          </p>
          <CallActions call={call} size="sm" compact />
        </>
      ) : (
        <>
          <p className="mb-4 text-ink-2">Nothing is planned.</p>
          <Button to={ROUTES.SCHEDULE_NEW} size="sm" variant="primary" icon={CalendarPlus}>
            Create Scheduler
          </Button>
        </>
      )}
    </Card>
  );
}

function Dashboard({ data, timezone }) {
  const { counts } = data;
  return (
    <div className="space-y-5">
      {data.service.status === "DEGRADED" && (
        <Alert kind="error" title="Calls are not being joined right now">
          The background service is not running. Your schedules are saved and continue when it is back.
        </Alert>
      )}
      <KpiGrid>
        <KpiCard label="Active" value={counts.schedules.scheduled} hint="schedules" icon={CalendarClock} to={`${ROUTES.SCHEDULES}?status=SCHEDULED`} />
        <KpiCard label="Paused" value={counts.schedules.paused} hint="schedules" icon={PauseCircle} to={`${ROUTES.SCHEDULES}?status=PAUSED`} />
        <KpiCard label="Today" value={counts.callsToday} hint="calls" icon={CalendarDays} to="#today" />
        <KpiCard label="Need a link" value={counts.callsNeedingLink} hint="calls" icon={Link2} to="#missing-links" />
      </KpiGrid>

      {data.activeCalls.length > 0 && (
        <ListCard title="Running now" items={data.activeCalls}>
          {(call) => (
            <CallRow key={call.id} call={call}>
              <StatusBadge map={CALL_STATUS} status={call.status} />
              <CallActions call={call} size="sm" compact />
            </CallRow>
          )}
        </ListCard>
      )}

      {/* Two independent columns, so a long list leaves no gap beside it. */}
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="min-w-0 space-y-5">
          <NextCallCard call={data.nextCall} />
          <div id="today" className="scroll-mt-20">
            <ListCard title="Today's calls" items={data.todaysCalls} empty="No calls today.">
              {(call) => (
                <CallRow key={call.id} call={call} detail={formatCallTime(call)}>
                  <StatusBadge map={CALL_STATUS} status={call.status} />
                </CallRow>
              )}
            </ListCard>
          </div>
          <div id="missing-links" className="scroll-mt-20">
            <ListCard title="Missing links" items={data.missingLinks} empty="Every planned call has a link.">
              {(call) => (
                <CallRow key={call.id} call={call}>
                  <Button size="sm" variant="primary" icon={Link2} to={ROUTES.CALL_EDIT(call.id)}>
                    Add link
                  </Button>
                </CallRow>
              )}
            </ListCard>
          </div>
        </div>
        <div className="min-w-0 space-y-5">
          <ConnectionCard connection={data.connection} timezone={timezone} />
          <ListCard title="Recent failures" items={data.recentFailures} empty="No failed calls.">
            {(call) => (
              <CallRow key={call.id} call={call} detail={`${formatDate(call.localDate)} · ${call.reasonLabel}`}>
                <Button size="sm" to={ROUTES.CALL(call.id)}>
                  View failure
                </Button>
              </CallRow>
            )}
          </ListCard>
          <ListCard
            title="Recent summaries"
            items={data.recentSummaries}
            empty="No summaries yet."
            action={
              <Link to={ROUTES.SUMMARIES} className="link text-[13px]">
                View all
              </Link>
            }
          >
            {(summary) => (
              <li key={summary.id} className="py-3 first:pt-0 last:pb-0">
                <Link to={ROUTES.SUMMARY(summary.callId)} className="link">
                  {summary.call.meetingName}, {formatDate(summary.call.localDate)}
                </Link>
                <p className="mt-0.5 line-clamp-2 text-[13px] text-ink-2">{summary.overview}</p>
              </li>
            )}
          </ListCard>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, error } = useSelector((state) => state.dashboard);
  const reload = useFetch(fetchDashboard);
  const dispatch = useDispatch();
  useEffect(() => {
    const timer = setInterval(() => dispatch(fetchDashboard({ background: true })), RELOAD_EVERY_MS);
    return () => clearInterval(timer);
  }, [dispatch]);

  return (
    <>
      <PageHead title="Dashboard" description={data ? formatDate(data.today) : undefined} />
      <BridgeNotice className="mb-5" />
      {error ? (
        <Card>
          <ErrorState error={error} onRetry={reload} />
        </Card>
      ) : data ? (
        <Dashboard data={data} timezone={user.timezone} />
      ) : (
        <PageSkeleton />
      )}
    </>
  );
}
