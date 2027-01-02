import { CalendarPlus, Trash2 } from "lucide-react";
import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { StatusBadge } from "../../components/badges/Badge.jsx";
import { Button } from "../../components/buttons/Button.jsx";
import { Alert } from "../../components/feedback/Alert.jsx";
import { EmptyState } from "../../components/feedback/EmptyState.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";
import { PageSkeleton } from "../../components/feedback/Skeleton.jsx";
import { BridgeNotice } from "../../components/layout/BridgeNotice.jsx";
import { Card } from "../../components/layout/Card.jsx";
import { DetailList } from "../../components/layout/DetailList.jsx";
import { PageHead } from "../../components/layout/PageHead.jsx";
import { Tabs } from "../../components/layout/Tabs.jsx";
import { ConfirmModal } from "../../components/modals/ConfirmModal.jsx";
import { ResourceList } from "../../components/tables/ResourceList.jsx";
import { CONNECTION_STATUS, SCHEDULE_STATUS } from "../../constants/badges.js";
import { LINK_MODES, WEEKDAYS } from "../../constants/options.js";
import { ROUTES } from "../../constants/routes.js";
import { useActiveCalls } from "../../hooks/useActiveCalls.js";
import { useFetch } from "../../hooks/useFetch.js";
import { useModal } from "../../hooks/useModal.js";
import { useTableQuery } from "../../hooks/useTableQuery.js";
import { fetchConnection } from "../../redux/actions/bridgeActions.js";
import { fetchCalls } from "../../redux/actions/callActions.js";
import { deleteScheduleHistory, fetchSchedule } from "../../redux/actions/scheduleActions.js";
import { clearCalls } from "../../redux/slices/callSlice.js";
import { clearCurrentSchedule } from "../../redux/slices/scheduleSlice.js";
import { toDuration } from "../../utils/rejoin.js";
import { DASH, formatCallTime, formatDate, formatTimeRange, plural } from "../../utils/format.js";
import { notify } from "../../utils/notify.js";
import { ActiveCallActions } from "../calls/ActiveCallActions.jsx";
import { SCHEDULE_HISTORY_COLUMNS, UPCOMING_COLUMNS } from "../calls/callColumns.jsx";
import { CallFilters } from "../calls/CallFilters.jsx";
import { CALL_HISTORY_TABLE } from "../calls/callLists.js";
import { CameraValue } from "../galleries/CameraValue.jsx";
import { ScheduleActions } from "./ScheduleActions.jsx";
import { ScheduleWarnings } from "./ScheduleWarnings.jsx";

const TABS = [
  { value: "overview", label: "Overview" },
  { value: "history", label: "Call history" },
  { value: "settings", label: "Settings" },
];

const UPCOMING_TABLE = { sortOrder: "asc" };
const rejoinText = (seconds) => {
  const { minutes, seconds: rest } = toDuration(seconds);
  return `${minutes} min ${rest} sec`;
};
const onOff = (value) => (value ? "On" : "Off");

function OverviewTab({ schedule }) {
  const table = useTableQuery(UPCOMING_TABLE);
  const data = useSelector((state) => state.calls);
  const connection = useSelector((state) => state.bridge.connection.data);
  useFetch(fetchConnection);
  const params = useMemo(() => ({ scheduleId: schedule.id, scope: "upcoming" }), [schedule.id]);
  const { nextCall } = schedule;

  return (
    <div className="space-y-5">
      <Card title="Schedule">
        <DetailList
          items={[
            { label: "Next call", value: nextCall ? `${formatDate(nextCall.localDate)}, ${formatCallTime(nextCall)}` : DASH },
            { label: "Timezone", value: schedule.timezone },
            { label: "Meeting link", value: schedule.maskedLink ? <span className="mono">{schedule.maskedLink}</span> : "Each date has its own link" },
            { label: "Bridge", value: connection ? <StatusBadge map={CONNECTION_STATUS} status={connection.status} /> : DASH },
            { label: "Microphone", value: onOff(schedule.microphone) },
            { label: "Camera", value: <CameraValue of={schedule} /> },
            { label: "AI summary", value: onOff(schedule.summaryEnabled) },
          ]}
        />
      </Card>
      <section>
        <h2 className="mb-3 text-[15px]">Upcoming calls</h2>
        <ResourceList
          caption="Upcoming calls"
          table={table}
          thunk={fetchCalls}
          data={data}
          clear={clearCalls}
          params={params}
          columns={UPCOMING_COLUMNS}
          empty={<EmptyState title="No upcoming calls">All dates of this schedule are over or cancelled.</EmptyState>}
        />
        {schedule.type === "RECURRING" && !schedule.untilDate && schedule.status === "SCHEDULED" && (
          <p className="mt-3 text-[13px] text-ink-2">Calls are planned about six weeks ahead. New dates are added automatically.</p>
        )}
      </section>
    </div>
  );
}

function HistoryTab({ schedule }) {
  const navigate = useNavigate();
  const table = useTableQuery(CALL_HISTORY_TABLE);
  const data = useSelector((state) => state.calls);
  const deletion = useModal();
  const params = useMemo(() => ({ scheduleId: schedule.id, scope: "past" }), [schedule.id]);

  return (
    <div className="space-y-3">
      <ResourceList
        caption="Past calls of this schedule"
        table={table}
        thunk={fetchCalls}
        data={data}
        clear={clearCalls}
        params={params}
        columns={SCHEDULE_HISTORY_COLUMNS}
        filters={<CallFilters table={table} />}
        empty={<EmptyState title="No past calls yet">Results appear here after the first call.</EmptyState>}
      />
      {schedule.allowedActions.includes("DELETE_HISTORY") && data.totalCount > 0 && (
        <div className="flex justify-end">
          <Button icon={Trash2} onClick={() => deletion.open()}>
            Delete history
          </Button>
        </div>
      )}
      {deletion.isOpen && (
        <ConfirmModal
          danger
          title="Delete the history?"
          confirmLabel="Delete history"
          action={() => deleteScheduleHistory(schedule.id)}
          onClose={deletion.close}
          onDone={({ deletedCalls, scheduleRemoved }) => {
            notify.success(`${plural(deletedCalls, "past call")} deleted`);
            if (scheduleRemoved) navigate(ROUTES.SCHEDULES, { replace: true });
          }}
        >
          <p>All past calls of this schedule and their summaries are deleted, also those hidden by a filter. It cannot be undone.</p>
          {["FINISHED", "CANCELLED"].includes(schedule.status) && <p>The schedule is closed, so it disappears as well.</p>}
        </ConfirmModal>
      )}
    </div>
  );
}

function SettingsTab({ schedule }) {
  const isSeries = schedule.type === "RECURRING";
  const days = WEEKDAYS.filter((day) => schedule.weekdays.includes(day.value)).map((day) => day.label);
  return (
    <Card
      title="Settings"
      action={
        schedule.allowedActions.includes("EDIT") && (
          <Button size="sm" to={ROUTES.SCHEDULE_EDIT(schedule.id)}>
            Edit
          </Button>
        )
      }
    >
      <DetailList
        items={[
          { label: "Type", value: isSeries ? "Recurring" : "One time" },
          { label: isSeries ? "Start date" : "Meeting date", value: formatDate(schedule.startDate) },
          isSeries && { label: "Repeats on", value: days.join(", ") },
          isSeries && { label: "Repeats until", value: schedule.untilDate ? formatDate(schedule.untilDate) : "No end date" },
          { label: "Time", value: `${formatTimeRange(schedule)}, ${schedule.timezone}` },
          isSeries && { label: "Link", value: LINK_MODES.find((mode) => mode.value === schedule.linkMode).label },
          { label: "Microphone", value: onOff(schedule.microphone) },
          { label: "Camera", value: <CameraValue of={schedule} /> },
          { label: "AI summary", value: onOff(schedule.summaryEnabled) },
          { label: "Joins again after your name is said", value: rejoinText(schedule.rejoinAfterSeconds) },
          { label: "Alert when completed", value: onOff(schedule.notifyOnCompletion) },
          { label: "Alert when failed", value: onOff(schedule.notifyOnFailure) },
        ]}
      />
    </Card>
  );
}

const TAB_CONTENT = { overview: OverviewTab, history: HistoryTab, settings: SettingsTab };

function ScheduleDetail({ id }) {
  const dispatch = useDispatch();
  const { state } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: schedule, error } = useSelector((store) => store.schedules.current);
  const reload = useFetch(fetchSchedule, { id });
  useActiveCalls(id);
  useEffect(
    () => () => {
      dispatch(clearCurrentSchedule());
    },
    [dispatch],
  );

  if (error) {
    return (
      <Card>
        <ErrorState error={error} onRetry={reload} backTo={ROUTES.SCHEDULES} backLabel="My Schedulers" />
      </Card>
    );
  }
  if (!schedule) return <PageSkeleton />;

  const wantedTab = searchParams.get("tab");
  const tab = TAB_CONTENT[wantedTab] ? wantedTab : "overview";
  const TabContent = TAB_CONTENT[tab];
  const { nextCall } = schedule;

  return (
    <>
      <PageHead
        title={schedule.meetingName}
        badge={<StatusBadge map={SCHEDULE_STATUS} status={schedule.status} />}
        description={schedule.description}
        actions={<ScheduleActions schedule={schedule} />}
      />
      <div className="mb-5 space-y-3">
        <BridgeNotice />
        {state?.isNew && schedule.status === "SCHEDULED" && (
          <Alert
            kind="success"
            title="Scheduled"
            action={
              <Button size="sm" icon={CalendarPlus} to={ROUTES.SCHEDULE_NEW}>
                Create another
              </Button>
            }
          >
            {nextCall && `Next call: ${formatDate(nextCall.localDate)}, ${formatCallTime(nextCall)}. `}
            You can close this page. The Shadow server must be running at the start time.
          </Alert>
        )}
        {schedule.activeCallId && (
          <Alert
            kind="info"
            title="A call is running now"
            action={
              <div className="flex flex-wrap gap-2">
                <Button size="sm" to={ROUTES.CALL(schedule.activeCallId)}>
                  View call
                </Button>
                <ActiveCallActions scheduleId={schedule.id} />
              </div>
            }
          />
        )}
        <ScheduleWarnings schedule={schedule} />
      </div>
      {/* Every tab has its own list state, so a new tab starts with a clean address. */}
      <Tabs
        label="Schedule"
        tabs={TABS}
        value={tab}
        onChange={(value) => setSearchParams(value === "overview" ? {} : { tab: value }, { replace: true, preventScrollReset: true, state })}
      >
        <TabContent key={tab} schedule={schedule} />
      </Tabs>
    </>
  );
}

export default function ScheduleDetailPage() {
  const { id } = useParams();
  return <ScheduleDetail key={id} id={id} />;
}
