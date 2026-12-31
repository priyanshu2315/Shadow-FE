import { useSelector } from "react-redux";
import { StatusBadge } from "../../components/badges/Badge.jsx";
import { CALL_STATUS, SCHEDULE_STATUS, shownStatus } from "../../constants/badges.js";
import { formatInstantTime } from "../../utils/format.js";

export const CallStatusBadge = ({ call }) => <StatusBadge map={CALL_STATUS} status={shownStatus(call)} />;

// The status of a schedule, or of its call while one is running. The page loads the running calls
// with useActiveCalls.
export function ScheduleStatusBadge({ schedule }) {
  const call = useSelector((state) => state.calls.active.list.find((active) => active.scheduleId === schedule.id));
  if (!call) return <StatusBadge map={SCHEDULE_STATUS} status={schedule.status} />;
  return (
    <>
      <CallStatusBadge call={call} />
      {call.rejoinAt && (
        <span className="text-[13px] text-ink-2">Joins again at {formatInstantTime(call.rejoinAt, call.timezone)}</span>
      )}
    </>
  );
}
