// Text for dates and times. Unknown values are shown as a dash.

export const DASH = "—";

const localDateFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});

export const formatDate = (localDate) =>
  localDate ? localDateFormat.format(new Date(`${localDate}T00:00:00Z`)) : DASH;

const splitClock = (time) => {
  const hour = Number(time.slice(0, 2));
  return { text: `${hour % 12 || 12}:${time.slice(3)}`, half: hour < 12 ? "AM" : "PM" };
};

export function formatClock(time) {
  if (!time) return DASH;
  const { text, half } = splitClock(time);
  return `${text} ${half}`;
}

export function formatTimeRange({ startTime, endTime }) {
  const start = splitClock(startTime);
  const end = splitClock(endTime);
  return `${start.text}${start.half === end.half ? "" : ` ${start.half}`}–${end.text} ${end.half}`;
}

// Intl knows "IST" only for Indian English; other zones read best in US English.
const localeOf = (timezone) => (["Asia/Kolkata", "Asia/Calcutta"].includes(timezone) ? "en-IN" : "en-US");

export function zoneName(timezone, at = new Date()) {
  const parts = new Intl.DateTimeFormat(localeOf(timezone), { timeZone: timezone, timeZoneName: "short" }).formatToParts(
    new Date(at),
  );
  return parts.find((part) => part.type === "timeZoneName").value;
}

// "10:00–10:30 AM IST", in the meeting's own timezone.
export const formatCallTime = (call) =>
  `${formatTimeRange(call)} ${zoneName(call.timezone, call.startAt ?? `${call.localDate}T12:00:00Z`)}`;

export function formatInstantTime(instant, timezone) {
  if (!instant) return DASH;
  return new Intl.DateTimeFormat("en-US", { timeZone: timezone, hour: "numeric", minute: "2-digit" }).format(
    new Date(instant),
  );
}

export function formatInstant(instant, timezone) {
  if (!instant) return DASH;
  const date = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(instant));
  return `${date}, ${formatInstantTime(instant, timezone)} ${zoneName(timezone, instant)}`;
}

export function formatDuration(seconds) {
  if (seconds === null || seconds === undefined) return DASH;
  if (seconds < 60) return `${seconds} sec`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  return minutes % 60 ? `${Math.floor(minutes / 60)} h ${minutes % 60} min` : `${minutes / 60} h`;
}

export const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;
