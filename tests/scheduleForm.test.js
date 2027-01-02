import { describe, expect, it } from "vitest";
import { toCallChanges } from "../src/pages/calls/callForm.js";
import {
  copiedSchedule,
  durationOf,
  emptySchedule,
  onlyAvailable,
  rightNow,
  toChangePreviewBody,
  toChanges,
  toCreateBody,
  toFormValues,
  toPreviewBody,
} from "../src/pages/schedules/scheduleForm.js";
import { problemsOf } from "../src/validation/common.js";
import { createScheduleSchema, editScheduleSchema } from "../src/validation/scheduleSchema.js";
import { rejoinProblem, toDuration, toSeconds } from "../src/utils/rejoin.js";

const LINK = "https://bridge-beta.vayuz.com/room?roomId=abcdabcd";
const user = { timezone: "Asia/Kolkata", notifyOnCompletion: true, notifyOnFailure: false };
const oneTime = {
  ...emptySchedule(user),
  meetingName: " Daily standup ",
  meetingUrl: LINK,
  startDate: "2027-01-04",
  startTime: "10:00",
  endTime: "10:30",
};
const series = { ...oneTime, type: "RECURRING", weekdays: [1, 2, 3, 4, 5] };
const saved = {
  ...toFormValues({ ...series, untilDate: null, summaryEnabled: false }),
  meetingName: "Daily standup",
  untilDate: null,
  rejoinAfterSeconds: 60,
};
const errorsOf = (schema, values) =>
  schema.validate(values, { abortEarly: false }).then(
    () => [],
    (error) => [...new Set(error.inner.map((item) => item.path))].sort(),
  );

describe("create a schedule", () => {
  it("sends no series fields for a one-time call", () => {
    expect(toCreateBody(oneTime, "id-1")).toEqual({
      requestId: "id-1",
      meetingName: "Daily standup",
      meetingUrl: LINK,
      type: "ONE_TIME",
      startDate: "2027-01-04",
      startTime: "10:00",
      endTime: "10:30",
      timezone: "Asia/Kolkata",
      microphone: false,
      camera: false,
      summaryEnabled: true,
      notifyOnCompletion: true,
      notifyOnFailure: false,
      rejoinAfterSeconds: 60,
    });
  });

  it("asks for a summary by default, but only when the server can write one", () => {
    const media = { microphone: { available: false }, camera: { available: false } };
    expect(onlyAvailable(emptySchedule(user), { ...media, summary: { available: true } }).summaryEnabled).toBe(true);
    expect(onlyAvailable(emptySchedule(user), { ...media, summary: { available: false } }).summaryEnabled).toBe(false);
  });

  it("sends the last date only when one is chosen", () => {
    expect(toCreateBody({ ...series, untilDate: "2027-02-01" }, "id")).toMatchObject({ untilDate: null, linkMode: "SAME_LINK" });
    expect(toCreateBody({ ...series, repeatEnds: "ON_DATE", untilDate: "2027-02-01" }, "id").untilDate).toBe("2027-02-01");
  });

  it("previews as soon as the dates are known", () => {
    expect(toPreviewBody({ ...oneTime, endTime: "" })).toBeNull();
    expect(toPreviewBody({ ...series, weekdays: [] })).toBeNull();
    expect(toPreviewBody({ ...series, repeatEnds: "ON_DATE", untilDate: "" })).toBeNull();
    expect(toPreviewBody({ ...oneTime, meetingUrl: "https:/" })).not.toHaveProperty("meetingUrl");
    expect(toPreviewBody(oneTime).meetingUrl).toBe(LINK);
  });

  it("finds missing and wrong input", async () => {
    expect(await errorsOf(createScheduleSchema, oneTime)).toEqual([]);
    expect(await errorsOf(createScheduleSchema, emptySchedule(user))).toEqual([
      "endTime",
      "meetingName",
      "meetingUrl",
      "startDate",
      "startTime",
    ]);
    expect(await errorsOf(createScheduleSchema, { ...series, weekdays: [], endTime: "09:00" })).toEqual(["endTime", "weekdays"]);
    expect(await errorsOf(createScheduleSchema, { ...series, repeatEnds: "ON_DATE", untilDate: "2027-01-01" })).toEqual(["untilDate"]);
    for (const meetingUrl of ["http://bridge-beta.vayuz.com/room?roomId=a", "javascript:alert(1)", "https://user:pass@bridge-beta.vayuz.com/room?roomId=a", "meeting"]) {
      expect(await errorsOf(createScheduleSchema, { ...oneTime, meetingUrl })).toEqual(["meetingUrl"]);
    }
  });
});

describe("dates and times of the form", () => {
  it("refuses text that is no date or time", async () => {
    expect(await errorsOf(createScheduleSchema, { ...oneTime, startDate: "30/02/2027", startTime: "10:3", endTime: "abc" })).toEqual([
      "endTime",
      "startDate",
      "startTime",
    ]);
    expect(toPreviewBody({ ...oneTime, startTime: "10:3" })).toBeNull();
    expect(toPreviewBody({ ...oneTime, startDate: "abc" })).toBeNull();
  });

  it("lists one problem per field and refuses the past", () => {
    const at = (today, clock) => problemsOf(createScheduleSchema, oneTime, { today, clock }).map(({ path }) => path);
    expect(at("2027-01-04", "09:59")).toEqual([]);
    expect(at("2027-01-04", "10:00")).toEqual(["startTime"]);
    expect(at("2027-01-05", "08:00")).toEqual(["startDate"]);
    expect(problemsOf(createScheduleSchema, { ...series, startDate: "2027-01-04" }, { today: "2027-01-04", clock: "12:00" })).toEqual([]);
    expect(problemsOf(createScheduleSchema, emptySchedule(user))).toHaveLength(5);
  });

  it("finds the length of a call", () => {
    expect(durationOf({ startTime: "", endTime: "" })).toBe(30);
    expect(durationOf({ startTime: "10:00", endTime: "10:45" })).toBe(45);
    expect(durationOf({ startTime: "09:45", endTime: "10:35" })).toBe("CUSTOM");
  });
});

describe("right now", () => {
  const at = (text) => rightNow(Date.parse(text), "Asia/Kolkata");

  it("starts in two minutes and ends two minutes later, in the timezone of the form", () => {
    const times = at("2027-01-04T10:00:59+05:30");
    expect(times).toEqual({ startDate: "2027-01-04", startTime: "10:02", endTime: "10:04" });
    expect(problemsOf(createScheduleSchema, { ...oneTime, ...times }, { today: "2027-01-04", clock: "10:00" })).toEqual([]);
    expect(rightNow(Date.parse("2027-01-04T10:00:00+05:30"), "UTC").startTime).toBe("04:32");
  });

  it("handles midnight", () => {
    expect(at("2027-01-04T23:58:30+05:30")).toEqual({ startDate: "2027-01-05", startTime: "00:00", endTime: "00:02" });
    expect(at("2027-01-04T23:56:30+05:30")).toEqual({ startDate: "2027-01-04", startTime: "23:58", endTime: "" });
  });
});

describe("time until Shadow joins again", () => {
  it("counts minutes and seconds, and two empty boxes mean 1 minute", () => {
    expect(toSeconds({ minutes: "1", seconds: "35" })).toBe(95);
    expect(toSeconds({ minutes: "", seconds: "30" })).toBe(30);
    expect(toSeconds({ minutes: "", seconds: "" })).toBe(60);
    expect(toDuration(95)).toEqual({ minutes: "1", seconds: "35" });
    expect(copiedSchedule({ meetingName: "A", rejoinAfterSeconds: 60 })).toEqual({
      meetingName: "A",
      photoGalleryId: "",
      rejoinAfter: { minutes: "1", seconds: "0" },
    });
  });

  it("refuses what the API refuses", async () => {
    expect(rejoinProblem({ minutes: "120", seconds: "" })).toBeUndefined();
    expect(rejoinProblem({ minutes: "120", seconds: "1" })).toMatch(/at most 120 minutes/);
    expect(rejoinProblem({ minutes: "0", seconds: "9" })).toMatch(/at least 10 seconds/);
    expect(rejoinProblem({ minutes: "1", seconds: "60" })).toMatch(/at most 59/);
    expect(await errorsOf(createScheduleSchema, { ...oneTime, rejoinAfter: { minutes: "0", seconds: "0" } })).toEqual(["rejoinAfter"]);
  });

  it("is sent only when it changed", () => {
    const values = { ...toFormValues(saved), rejoinAfter: { minutes: "", seconds: "45" } };
    expect(toChanges(saved, values)).toEqual({ rejoinAfterSeconds: 45 });
    expect(toChangePreviewBody(saved, { ...values, rejoinAfter: { minutes: "0", seconds: "5" } }, {})).toBeNull();
  });
});

describe("edit a schedule", () => {
  const values = toFormValues(saved);

  it("sends only what changed", () => {
    expect(toChanges(saved, values)).toEqual({});
    expect(toChanges(saved, { ...values, startTime: "11:00", endTime: "11:30" })).toEqual({ startTime: "11:00", endTime: "11:30" });
    expect(toChanges(saved, { ...values, weekdays: [1, 3] })).toEqual({ weekdays: [1, 3] });
    expect(toChanges({ ...saved, untilDate: "2027-02-01" }, values)).toEqual({ untilDate: null });
  });

  it("never sends the locked start date of a series", () => {
    expect(toChanges(saved, { ...values, startDate: "2027-05-05" })).toEqual({});
  });

  it("previews nothing without a change", () => {
    const options = { fromCallId: "call-1", overridePolicy: "KEEP" };
    expect(toChangePreviewBody(saved, values, options)).toBeNull();
    expect(toChangePreviewBody(saved, { ...values, summaryEnabled: true }, options)).toEqual({
      summaryEnabled: true,
      fromCallId: "call-1",
      overridePolicy: "KEEP",
    });
  });

  it("needs a link only when a series changes to one link for all calls", async () => {
    const perCall = { ...saved, linkMode: "NEW_LINK_EACH_CALL" };
    const perCallValues = toFormValues(perCall);
    expect(await errorsOf(editScheduleSchema(saved), values)).toEqual([]);
    expect(await errorsOf(editScheduleSchema(perCall), perCallValues)).toEqual([]);
    expect(await errorsOf(editScheduleSchema(perCall), { ...perCallValues, linkMode: "SAME_LINK" })).toEqual(["meetingUrl"]);
    // The API refuses a common link while every call has its own.
    expect(toChanges(perCall, { ...perCallValues, meetingUrl: LINK })).toEqual({});
  });

  it("changes one call only where it differs", () => {
    const call = { startTime: "10:00", endTime: "10:30", summary: { enabled: true } };
    const same = { meetingUrl: " ", startTime: "10:00", endTime: "10:30", summaryEnabled: true };
    expect(toCallChanges(call, same)).toEqual({});
    expect(toCallChanges(call, { ...same, meetingUrl: LINK, summaryEnabled: false })).toEqual({ meetingUrl: LINK, summaryEnabled: false });
  });
});
