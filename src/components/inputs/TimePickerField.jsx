import { Clock } from "lucide-react";
import { formatClock } from "../../utils/format.js";
import { isClockTime, parseClock } from "../../utils/time.js";
import { PickerField } from "./PickerField.jsx";
import { TimeColumns } from "./TimeColumns.jsx";

// Any day without a clock change will do: only the time is used.
const toDate = (value) => (isClockTime(value) ? new Date(2000, 0, 1, Number(value.slice(0, 2)), Number(value.slice(3))) : null);
const format = (value) => (isClockTime(value) ? formatClock(value) : (value ?? ""));

// Value: "HH:mm", 24-hour. Choose hour, minute and AM or PM, or type any time.
export const TimePickerField = (props) => (
  <PickerField
    {...props}
    icon={Clock}
    format={format}
    parse={parseClock}
    toDate={toDate}
    panel={TimeColumns}
    showTimeSelectOnly
    dateFormat="h:mm aa"
    placeholderText="10:30 AM"
  />
);
