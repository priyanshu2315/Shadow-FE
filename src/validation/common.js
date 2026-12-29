import { string } from "yup";
import { isClockTime, isLocalDate } from "../utils/time.js";

export const emailField = string()
  .trim()
  .required("Enter your email address.")
  .max(254, "This email address is too long.")
  .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address, for example name@company.com.");

export const newPasswordField = string()
  .required("Enter a password.")
  .min(8, "Use at least 8 characters.")
  .max(128, "Use at most 128 characters.");

export const personNameField = string().trim().required("Enter your name.").max(80, "Use at most 80 characters.");

// Only the shape is checked here. The API knows the approved Bridge addresses.
export function isHttpsLink(value) {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return url.protocol === "https:" && !url.username && !url.password;
}

export const meetingUrlField = string()
  .trim()
  .max(2048, "This link is too long.")
  .test("https-link", "Paste the complete meeting link. It starts with https://.", (value) => !value || isHttpsLink(value));

// The pickers keep text that is not a date or time as it was typed, so it is refused here.
export const dateField = (message) =>
  string()
    .required(message)
    .test("date", "Enter a valid date, for example 25/01/2027.", (value) => !value || isLocalDate(value));

export const clockField = (message) =>
  string()
    .required(message)
    .test("clock", "Enter a valid time, for example 10:30 AM.", (value) => !value || isClockTime(value));

// "09:45" < "10:30" also works as a comparison of texts.
export const endTimeField = clockField("Choose an end time.").when("startTime", ([startTime], field) =>
  field.test(
    "after-start",
    "The end time must be later than the start time on the same day.",
    (value) => !isClockTime(startTime) || !isClockTime(value) || value > startTime,
  ),
);

// The first problem of every field, in the order of the form: [{ path, message }].
export function problemsOf(schema, values, context) {
  try {
    schema.validateSync(values, { abortEarly: false, context });
    return [];
  } catch (error) {
    if (error.name !== "ValidationError") throw error;
    const problems = new Map();
    for (const { path, message } of error.inner) if (!problems.has(path)) problems.set(path, { path, message });
    return [...problems.values()];
  }
}
