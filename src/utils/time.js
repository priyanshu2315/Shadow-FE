// Local dates are "YYYY-MM-DD", clock times "HH:mm", timezones IANA names.

const partsIn = (instant, timezone) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(new Date(instant));
  return Object.fromEntries(parts.map(({ type, value }) => [type, value]));
};

export function localDateOf(instant, timezone) {
  const { year, month, day } = partsIn(instant, timezone);
  return `${year}-${month}-${day}`;
}

export function clockTimeOf(instant, timezone) {
  const { hour, minute } = partsIn(instant, timezone);
  return `${hour}:${minute}`;
}

// The instant at which a clock in `timezone` shows this date and time.
export function zonedInstant(localDate, time, timezone) {
  const wanted = Date.parse(`${localDate}T${time}:00Z`);
  const shownAt = (instant) => Date.parse(`${localDateOf(instant, timezone)}T${clockTimeOf(instant, timezone)}:00Z`);
  let instant = wanted;
  // The second round corrects the offset when a clock change lies between the two.
  for (let round = 0; round < 2; round += 1) instant += wanted - shownAt(instant);
  return new Date(instant);
}

// "10:00" + 30 -> "10:30". Returns null when the result is on the next day.
export function addMinutes(time, minutes) {
  const total = Number(time.slice(0, 2)) * 60 + Number(time.slice(3)) + minutes;
  if (total >= 24 * 60) return null;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

export const isClockTime = (value) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value ?? "");

export function isLocalDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? "")) return false;
  const date = new Date(`${value}T00:00:00Z`);
  // "2027-02-30" would silently become 2 March.
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// What people type: "10:30 PM", "1030pm", "10.30", "9" or "22:30". Returns "HH:mm" or null.
export function parseClock(text) {
  const match = /^(\d{1,2})(?:[:.]?(\d{2}))?\s*(?:([ap])\.?m?\.?)?$/i.exec(text.trim());
  if (!match) return null;
  const [, hourText, minute = "00", half] = match;
  let hour = Number(hourText);
  if (half) {
    if (hour < 1 || hour > 12) return null;
    hour = (hour % 12) + (half.toLowerCase() === "p" ? 12 : 0);
  }
  const time = `${String(hour).padStart(2, "0")}:${minute}`;
  return isClockTime(time) ? time : null;
}

// "4/1/2027", "04-01-2027" (day first) or "2027-01-04". Returns "YYYY-MM-DD" or null.
export function parseLocalDate(text) {
  const typed = text.trim();
  const match = /^(\d{1,2})[/.\-\s](\d{1,2})[/.\-\s](\d{4})$/.exec(typed);
  const date = match ? `${match[3]}-${match[2].padStart(2, "0")}-${match[1].padStart(2, "0")}` : typed;
  return isLocalDate(date) ? date : null;
}
