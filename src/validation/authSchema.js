import { object, ref, string } from "yup";
import { emailField, newPasswordField, personNameField } from "./common.js";

const repeatPasswordField = string()
  .required("Repeat the password.")
  .oneOf([ref("password")], "The passwords are not the same.");

export const loginSchema = object({
  email: emailField,
  password: string().required("Enter your password."),
});

export const registerSchema = object({
  name: personNameField,
  email: emailField,
  password: newPasswordField,
  timezone: string().required("Choose a timezone."),
});

export const emailSchema = object({ email: emailField });

export const resetPasswordSchema = object({ password: newPasswordField, repeatPassword: repeatPasswordField });
