import { CALL_STATUS, SCHEDULE_STATUS, SUMMARY_STATUS } from "./badges.js";

const toOptions = (map, keys = Object.keys(map)) => keys.map((value) => ({ value, label: map[value].label }));

export const SCHEDULE_STATUS_OPTIONS = toOptions(SCHEDULE_STATUS);
// Meeting History shows closed calls only.
export const PAST_CALL_STATUS_OPTIONS = toOptions(CALL_STATUS, ["COMPLETED", "FAILED", "SKIPPED", "CANCELLED"]);
export const SUMMARY_STATUS_OPTIONS = toOptions(SUMMARY_STATUS);

export const SCHEDULE_TYPES = [
  { value: "ONE_TIME", label: "One time" },
  { value: "RECURRING", label: "Recurring" },
];

export const CUSTOM_DURATION = "CUSTOM";

// Length of a call. All but "Custom" set the end time.
export const DURATIONS = [
  { value: 15, label: "15 min" },
  { value: 30, label: "30 min" },
  { value: 45, label: "45 min" },
  { value: CUSTOM_DURATION, label: "Custom" },
];

export const LINK_MODES = [
  {
    value: "SAME_LINK",
    label: "Same link every time",
    description: "All dates use this link. You can still set another link for a single date.",
  },
  {
    value: "NEW_LINK_EACH_CALL",
    label: "New link for each call",
    description:
      "The link is used for the first date only. Add a link to every later date. We remind you 24 hours before, and a call without a link is skipped.",
  },
];

export const REPEAT_ENDS = [
  { value: "NEVER", label: "No end date" },
  { value: "ON_DATE", label: "Until a date" },
];

export const OVERRIDE_POLICIES = [
  { value: "KEEP", label: "Keep them", description: "These dates stay as they are." },
  { value: "REPLACE", label: "Replace them", description: "These dates get the new settings too." },
];

export const WEEKDAYS = [
  { value: 1, label: "Monday", short: "Mon" },
  { value: 2, label: "Tuesday", short: "Tue" },
  { value: 3, label: "Wednesday", short: "Wed" },
  { value: 4, label: "Thursday", short: "Thu" },
  { value: 5, label: "Friday", short: "Fri" },
  { value: 6, label: "Saturday", short: "Sat" },
  { value: 7, label: "Sunday", short: "Sun" },
];

export const PAGE_SIZES = [10, 20, 50, 100];

export const SIMULATION_SETTINGS = {
  admission: [
    { value: "AUTO", label: "Admit at once" },
    { value: "MANUAL", label: "Wait until I admit or deny" },
    { value: "DENY", label: "Deny admission" },
    { value: "NETWORK_ERROR", label: "Network error while joining" },
  ],
  loginState: [
    { value: "VALID", label: "Valid" },
    { value: "EXPIRED", label: "Expired" },
    { value: "VERIFICATION_REQUIRED", label: "Extra verification required" },
  ],
  linkState: [
    { value: "VALID", label: "Valid" },
    { value: "EXPIRED", label: "Expired" },
  ],
  summaryOutcome: [
    { value: "SUCCESS", label: "Succeeds" },
    { value: "FAIL", label: "Fails" },
  ],
};

// Older browsers list some zones only under a former name.
const FORMER_NAMES = { "Asia/Calcutta": "Asia/Kolkata" };

export function timezoneOptions(current) {
  const zones = new Set(Intl.supportedValuesOf("timeZone").map((zone) => FORMER_NAMES[zone] ?? zone));
  zones.add("Asia/Kolkata").add("UTC");
  if (current) zones.add(current);
  return [...zones].sort().map((zone) => ({ value: zone, label: zone.replaceAll("_", " ") }));
}
