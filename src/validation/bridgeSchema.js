import { object, string } from "yup";

// The shape of a token is up to Bridge, so no format such as JWT is expected here.
export const bridgeSchema = object({
  agentToken: string()
    .trim()
    .required("Enter your Bridge agent token.")
    .max(16_384, "This is too long for an agent token.")
    .matches(/^\S+$/, "An agent token has no spaces. Copy it again from Bridge."),
});
