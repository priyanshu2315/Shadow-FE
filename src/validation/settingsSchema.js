import { boolean, object, ref, string } from "yup";
import { newPasswordField, personNameField } from "./common.js";

export const profileSchema = object({
  name: personNameField,
  timezone: string().required("Choose a timezone."),
});

export const notificationSettingsSchema = object({
  notifyOnCompletion: boolean().required(),
  notifyOnFailure: boolean().required(),
});

// "Priya, Priyanshu" -> ["Priya", "Priyanshu"]
export const splitNames = (text) => [...new Set((text ?? "").split(",").map((name) => name.trim()).filter(Boolean))];

const isShort = (name) => (name.match(/\p{L}/gu) ?? []).length < 3;

// The same rules as in the API.
export const nameAlertSchema = object({
  mentionEmail: boolean().default(true),
  mentionNames: string()
    .test("count", "Use at most 5 names.", (value) => splitNames(value).length <= 5)
    .test("length", "Use at most 40 characters for each name.", (value) => splitNames(value).every((name) => name.length <= 40))
    .test("letters", "Use only the letters A to Z, for example Priyanshu.", (value) =>
      splitNames(value).every((name) => /^[\p{Script=Latin}\p{M}' .-]+$/u.test(name)),
    )
    .test("short", "Use at least 3 letters for each name. Shorter ones cause false alerts.", (value) => !splitNames(value).some(isShort)),
});

export const passwordSchema = object({
  currentPassword: string().required("Enter your current password."),
  newPassword: newPasswordField.notOneOf([ref("currentPassword")], "Choose a password that you do not use yet."),
  repeatPassword: string()
    .required("Repeat the new password.")
    .oneOf([ref("newPassword")], "The passwords are not the same."),
});
