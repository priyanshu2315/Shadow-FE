import { CalendarDays } from "lucide-react";
import { isLocalDate, parseLocalDate } from "../../utils/time.js";
import { PickerField } from "./PickerField.jsx";

// The calendar works with Date objects in the timezone of the browser. Only their day is used.
const toDate = (value) => {
  if (!isLocalDate(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
};
const pad = (number) => String(number).padStart(2, "0");
const fromDate = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const format = (value) => (isLocalDate(value) ? value.split("-").reverse().join("/") : (value ?? ""));

// Value: "YYYY-MM-DD". Shown and typed as DD/MM/YYYY.
export const DatePickerField = ({ min, ...props }) => (
  <PickerField
    {...props}
    icon={CalendarDays}
    format={format}
    parse={parseLocalDate}
    toDate={toDate}
    fromDate={fromDate}
    minDate={toDate(min) ?? undefined}
    placeholderText="DD/MM/YYYY"
    dateFormat="dd/MM/yyyy"
    calendarStartDay={1}
  />
);
