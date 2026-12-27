import { Link } from "react-router-dom";
import { StatusBadge } from "../../components/badges/Badge.jsx";
import { CALL_STATUS, SUMMARY_STATUS } from "../../constants/badges.js";
import { ROUTES } from "../../constants/routes.js";
import { DASH, formatCallTime, formatDate, formatDuration, formatInstantTime } from "../../utils/format.js";
import { CallActions } from "./CallActions.jsx";

// Columns of the call lists. Every time is shown in the timezone of the meeting.

const date = {
  key: "date",
  header: "Date",
  sortKey: "startAt",
  render: (call) => (
    <Link to={ROUTES.CALL(call.id)} className="link whitespace-nowrap">
      {formatDate(call.localDate)}
    </Link>
  ),
};
const meeting = {
  key: "meeting",
  header: "Meeting",
  render: (call) => (
    <Link to={ROUTES.CALL(call.id)} className="link">
      {call.meetingName}
    </Link>
  ),
};
const plainDate = { ...date, render: (call) => <span className="whitespace-nowrap">{formatDate(call.localDate)}</span> };
const time = { key: "time", header: "Scheduled", mono: true, render: formatCallTime };
const status = {
  key: "status",
  header: "Status",
  render: (call) => <StatusBadge map={CALL_STATUS} status={call.status} />,
};
const joined = { key: "joined", header: "Joined", mono: true, render: (call) => formatInstantTime(call.joinedAt, call.timezone) };
const left = { key: "left", header: "Left", mono: true, render: (call) => formatInstantTime(call.leftAt, call.timezone) };
const connected = { key: "connected", header: "Connected", mono: true, render: (call) => formatDuration(call.connectedSeconds) };
const result = {
  key: "result",
  header: "Result",
  wide: true,
  render: (call) => (
    <div className="flex flex-wrap items-center gap-2">
      <StatusBadge map={CALL_STATUS} status={call.status} />
      {call.reasonLabel && <span className="text-[13px] text-ink-2">{call.reasonLabel}</span>}
    </div>
  ),
};
const summary = {
  key: "summary",
  header: "Summary",
  render: (call) =>
    call.summary.status === "READY" ? (
      <Link to={ROUTES.SUMMARY(call.id)} className="link whitespace-nowrap">
        View summary
      </Link>
    ) : (
      <StatusBadge map={SUMMARY_STATUS} status={call.summary.status} />
    ),
};
const link = {
  key: "link",
  header: "Link",
  mono: true,
  render: (call) => call.maskedLink ?? DASH,
};
const actions = { key: "actions", header: "", render: (call) => <CallActions call={call} size="sm" compact /> };

export const HISTORY_COLUMNS = [meeting, plainDate, time, joined, left, connected, result, summary];
export const SCHEDULE_HISTORY_COLUMNS = [date, time, joined, left, connected, result, summary];
export const UPCOMING_COLUMNS = [{ ...date, sortKey: undefined }, time, status, link, actions];
