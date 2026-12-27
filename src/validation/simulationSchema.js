import { boolean, object, string } from "yup";

export const simulationSchema = object({
  admission: string().required("Choose a value."),
  loginState: string().required("Choose a value."),
  linkState: string().required("Choose a value."),
  mediaConfirmed: boolean().required(),
  captionsAvailable: boolean().required(),
  summaryOutcome: string().required("Choose a value."),
});

export const clockSchema = object({
  date: string().required("Choose a date."),
  time: string().required("Choose a time."),
});
