import { boolean, object, string } from "yup";
import { clockField, dateField } from "./common.js";

export const simulationSchema = object({
  admission: string().required("Choose a value."),
  loginState: string().required("Choose a value."),
  linkState: string().required("Choose a value."),
  mediaConfirmed: boolean().required(),
  captionsAvailable: boolean().required(),
  summaryOutcome: string().required("Choose a value."),
});

export const clockSchema = object({
  date: dateField("Choose a date."),
  time: clockField("Choose a time."),
});
