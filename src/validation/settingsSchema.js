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

export const passwordSchema = object({
  currentPassword: string().required("Enter your current password."),
  newPassword: newPasswordField.notOneOf([ref("currentPassword")], "Choose a password that you do not use yet."),
  repeatPassword: string()
    .required("Repeat the new password.")
    .oneOf([ref("newPassword")], "The passwords are not the same."),
});
