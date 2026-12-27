import { array, boolean, number, object, string } from "yup";
import { clockField, endTimeField, meetingUrlField } from "./common.js";

const isRecurring = { is: "RECURRING" };

const fields = {
  meetingName: string().trim().required("Enter a meeting name.").max(120, "Use at most 120 characters."),
  meetingUrl: meetingUrlField,
  type: string().required(),
  startDate: string().required("Choose a date."),
  weekdays: array()
    .of(number().required())
    .when("type", { ...isRecurring, then: (field) => field.min(1, "Choose at least one day.") }),
  repeatEnds: string().required(),
  untilDate: string().when(["type", "repeatEnds", "startDate"], ([type, repeatEnds, startDate], field) =>
    type === "RECURRING" && repeatEnds === "ON_DATE"
      ? field
          .required("Choose the last date.")
          .test("after-start", "The last date must not be before the start date.", (value) => !startDate || !value || value >= startDate)
      : field,
  ),
  startTime: clockField("Choose a start time."),
  endTime: endTimeField,
  timezone: string().required("Choose a timezone."),
  linkMode: string().required(),
  microphone: boolean().required(),
  camera: boolean().required(),
  summaryEnabled: boolean().required(),
  notifyOnCompletion: boolean().required(),
  notifyOnFailure: boolean().required(),
};

export const createScheduleSchema = object({
  ...fields,
  meetingUrl: meetingUrlField.required("Paste the Bridge meeting link."),
});

// While editing, an empty link means "keep the current one". It is needed only when a series
// with a link per call changes to one link for all calls.
export const editScheduleSchema = (schedule) =>
  object({
    ...fields,
    meetingUrl: meetingUrlField.when("linkMode", ([linkMode], field) =>
      schedule.linkMode === "NEW_LINK_EACH_CALL" && linkMode === "SAME_LINK"
        ? field.required("Paste the link that all future calls will use.")
        : field,
    ),
  });
