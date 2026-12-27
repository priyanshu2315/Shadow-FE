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
