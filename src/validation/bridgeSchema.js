import { object, string } from "yup";

export const bridgeSchema = object({
  identifier: string()
    .trim()
    .required("Enter your employee ID or email.")
    .min(3, "Use at least 3 characters.")
    .max(254, "This is too long."),
  password: string().required("Enter your Bridge password.").max(256, "This is too long."),
});
