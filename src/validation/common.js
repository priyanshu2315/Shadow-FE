import { string } from "yup";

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

export const clockField = (message) => string().required(message);

// "09:45" < "10:30" also works as a comparison of texts.
export const endTimeField = string()
  .required("Choose an end time.")
  .when("startTime", ([startTime], field) =>
    field.test("after-start", "The end time must be later than the start time on the same day.", (value) =>
      !startTime || !value || value > startTime,
    ),
  );
