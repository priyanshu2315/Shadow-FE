import { boolean, object } from "yup";
import { clockField, endTimeField, meetingUrlField } from "./common.js";

export const callSchema = object({
  meetingUrl: meetingUrlField,
  startTime: clockField("Choose a start time."),
  endTime: endTimeField,
  summaryEnabled: boolean().required(),
});
