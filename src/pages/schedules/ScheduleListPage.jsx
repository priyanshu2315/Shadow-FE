import { CalendarPlus } from "lucide-react";
import { useCallback } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { StatusBadge } from "../../components/badges/Badge.jsx";
import { Button } from "../../components/buttons/Button.jsx";
import { EmptyState } from "../../components/feedback/EmptyState.jsx";
import { FilterSelect } from "../../components/inputs/FilterSelect.jsx";
import { SearchInput } from "../../components/inputs/SearchInput.jsx";
import { BridgeNotice } from "../../components/layout/BridgeNotice.jsx";
import { PageHead } from "../../components/layout/PageHead.jsx";
import { ResourceList } from "../../components/tables/ResourceList.jsx";
import { SCHEDULE_STATUS } from "../../constants/badges.js";
import { SCHEDULE_STATUS_OPTIONS } from "../../constants/options.js";
import { ROUTES } from "../../constants/routes.js";
import { useActiveCalls } from "../../hooks/useActiveCalls.js";
import { useTableQuery } from "../../hooks/useTableQuery.js";
import { fetchSchedules } from "../../redux/actions/scheduleActions.js";
import { clearSchedules } from "../../redux/slices/scheduleSlice.js";
import { DASH, formatCallTime, formatDate } from "../../utils/format.js";
import { ActiveCallActions } from "../calls/ActiveCallActions.jsx";
import { ScheduleActions } from "./ScheduleActions.jsx";
import { WarningBadges } from "./ScheduleWarnings.jsx";

const TABLE = {
  sortBy: "createdAt",
  sortOrder: "desc",
  sortKeys: ["createdAt", "meetingName", "status"],
  filters: ["search", "status"],
};

const COLUMNS = [
  {
    key: "name",
    header: "Meeting",
    sortKey: "meetingName",
    render: (schedule) => (
      <>
        <Link to={ROUTES.SCHEDULE(schedule.id)} className="link">
          {schedule.meetingName}
        </Link>
        <p className="mt-0.5 text-[13px] text-ink-2">{schedule.description}</p>
      </>
    ),
  },
  {
    key: "status",
    header: "Status",
    sortKey: "status",
    render: (schedule) => (
      <div className="flex flex-wrap gap-1.5">
        <StatusBadge map={SCHEDULE_STATUS} status={schedule.status} />
        <WarningBadges schedule={schedule} />
      </div>
    ),
  },
  {
    key: "next",
    header: "Next call",
    render: ({ nextCall }) =>
      nextCall ? (
        <div className="lg:whitespace-nowrap">
          <p>{formatDate(nextCall.localDate)}</p>
          <p className="mono text-ink-2">{formatCallTime(nextCall)}</p>
        </div>
      ) : (
        DASH
      ),
  },
  {
    key: "actions",
    header: "",
    render: (schedule) => (
      <div className="flex flex-wrap items-center gap-2 md:flex-nowrap md:justify-end">
        <ActiveCallActions scheduleId={schedule.id} />
        <ScheduleActions schedule={schedule} asIcons />
      </div>
    ),
  },
];

export default function ScheduleListPage() {
  const navigate = useNavigate();
  const table = useTableQuery(TABLE);
  const data = useSelector((state) => state.schedules);
  useActiveCalls();
  const open = useCallback((schedule) => navigate(ROUTES.SCHEDULE(schedule.id)), [navigate]);
  const { query, setSearch, setFilter } = table;
  const createButton = (
    <Button to={ROUTES.SCHEDULE_NEW} variant="primary" icon={CalendarPlus}>
      Create Scheduler
    </Button>
  );

  return (
    <>
      <PageHead title="My Schedulers" description="Each schedule plans one call or a series of calls." actions={createButton} />
      <BridgeNotice className="mb-5" />
      <ResourceList
        caption="Schedules"
        table={table}
        thunk={fetchSchedules}
        data={data}
        clear={clearSchedules}
        columns={COLUMNS}
        onRowClick={open}
        filters={
          <>
            <div className="lg:w-64">
              <SearchInput label="Search by meeting name" placeholder="Meeting name" value={query.search} onSearch={setSearch} />
            </div>
            <div className="lg:w-48">
              <FilterSelect label="Status" value={query.status} onChange={(value) => setFilter("status", value)} options={SCHEDULE_STATUS_OPTIONS} />
            </div>
          </>
        }
        empty={
          <EmptyState title="No schedules yet" action={createButton}>
            Plan your first Bridge call. It takes a meeting link, a date and a time.
          </EmptyState>
        }
      />
    </>
  );
}
