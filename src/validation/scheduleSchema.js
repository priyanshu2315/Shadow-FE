import { array, boolean, mixed, number, object, string } from "yup";
import { rejoinProblem } from "../utils/rejoin.js";
import { isLocalDate } from "../utils/time.js";
import { clockField, dateField, endTimeField, meetingUrlField } from "./common.js";

const isRecurring = { is: "RECURRING" };

const fields = {
  meetingName: string().trim().required("Enter a meeting name.").max(120, "Use at most 120 characters."),
  meetingUrl: meetingUrlField,
  type: string().required(),
  startDate: dateField("Choose a date."),
  weekdays: array()
    .of(number().required())
    .when("type", { ...isRecurring, then: (field) => field.min(1, "Choose at least one day.") }),
  repeatEnds: string().required(),
  untilDate: string().when(["type", "repeatEnds", "startDate"], ([type, repeatEnds, startDate], field) =>
    type === "RECURRING" && repeatEnds === "ON_DATE"
      ? dateField("Choose the last date.").test(
          "after-start",
          "The last date must not be before the start date.",
          (value) => !isLocalDate(startDate) || !isLocalDate(value) || value >= startDate,
        )
      : field,
  ),
  startTime: clockField("Choose a start time."),
  endTime: endTimeField,
  timezone: string().required("Choose a timezone."),
  linkMode: string().required(),
  microphone: boolean().required(),
  camera: boolean().required(),
  // Empty means no video.
  photoGalleryId: string(),
  summaryEnabled: boolean().required(),
  notifyOnCompletion: boolean().required(),
  notifyOnFailure: boolean().required(),
  rejoinAfter: mixed().test("rejoin", (value, { createError }) => {
    const problem = rejoinProblem(value);
    return problem ? createError({ message: `Join again after: ${problem}` }) : true;
  }),
};

// A new schedule starts in the future. The form passes the current date and time of its timezone as
// context: { today, clock }.
export const createScheduleSchema = object({
  ...fields,
  startDate: fields.startDate.test("not-past", "Choose today or a later date.", (value, { options }) => {
    const today = options.context?.today;
    return !today || !isLocalDate(value) || value >= today;
  }),
  startTime: fields.startTime.test("future", "This time has already passed. Choose a later time.", (value, { options, parent }) => {
    const { today, clock } = options.context ?? {};
    return !today || !value || parent.type !== "ONE_TIME" || parent.startDate !== today || value > clock;
  }),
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
