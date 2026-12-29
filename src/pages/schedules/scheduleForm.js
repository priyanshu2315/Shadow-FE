// Translates between the values of the form and the bodies of the API.

import { CUSTOM_DURATION, DURATIONS } from "../../constants/options.js";
import { addMinutes, isClockTime, isLocalDate } from "../../utils/time.js";
import { isHttpsLink } from "../../validation/common.js";

const SUGGESTED_MINUTES = 30;

// The entry of DURATIONS that fits the times of a form.
export function durationOf({ startTime, endTime }) {
  if (!endTime) return SUGGESTED_MINUTES;
  const fits = ({ value }) => value !== CUSTOM_DURATION && isClockTime(startTime) && addMinutes(startTime, value) === endTime;
  return DURATIONS.find(fits)?.value ?? CUSTOM_DURATION;
}

export const emptySchedule = (user) => ({
  meetingName: "",
  meetingUrl: "",
  type: "ONE_TIME",
  startDate: "",
  weekdays: [],
  repeatEnds: "NEVER",
  untilDate: "",
  startTime: "",
  endTime: "",
  timezone: user.timezone,
  linkMode: "SAME_LINK",
  microphone: false,
  camera: false,
  summaryEnabled: false,
  notifyOnCompletion: user.notifyOnCompletion,
  notifyOnFailure: user.notifyOnFailure,
});

// Switches off what the server cannot do. A copied schedule may still ask for it, and the field is locked.
export const onlyAvailable = (values, { microphone, camera, summary }) => ({
  ...values,
  microphone: values.microphone && microphone.available,
  camera: values.camera && camera.available,
  summaryEnabled: values.summaryEnabled && summary.available,
});

// Used for editing. The API never returns the full link, so that field stays empty.
export const toFormValues = (schedule) => ({
  meetingName: schedule.meetingName,
  meetingUrl: "",
  type: schedule.type,
  startDate: schedule.startDate,
  weekdays: schedule.weekdays,
  repeatEnds: schedule.untilDate ? "ON_DATE" : "NEVER",
  untilDate: schedule.untilDate ?? "",
  startTime: schedule.startTime,
  endTime: schedule.endTime,
  timezone: schedule.timezone,
  linkMode: schedule.linkMode,
  microphone: schedule.microphone,
  camera: schedule.camera,
  summaryEnabled: schedule.summaryEnabled,
  notifyOnCompletion: schedule.notifyOnCompletion,
  notifyOnFailure: schedule.notifyOnFailure,
});

const untilDateOf = (values) => (values.repeatEnds === "ON_DATE" ? values.untilDate : null);

const toRule = (values) => ({
  type: values.type,
  startDate: values.startDate,
  startTime: values.startTime,
  endTime: values.endTime,
  timezone: values.timezone,
  ...(values.type === "RECURRING" && {
    weekdays: values.weekdays,
    untilDate: untilDateOf(values),
    linkMode: values.linkMode,
  }),
});

const hasRule = (values) =>
  isLocalDate(values.startDate) &&
  isClockTime(values.startTime) &&
  isClockTime(values.endTime) &&
  Boolean(values.timezone) &&
  (values.type === "ONE_TIME" ||
    (values.weekdays.length > 0 && (values.repeatEnds !== "ON_DATE" || isLocalDate(values.untilDate))));

// Body of POST /schedules/preview, or null while the form is not complete enough.
export function toPreviewBody(values) {
  if (!hasRule(values)) return null;
  const meetingUrl = values.meetingUrl.trim();
  return { ...toRule(values), ...(isHttpsLink(meetingUrl) && { meetingUrl }) };
}

export const toCreateBody = (values, requestId) => ({
  requestId,
  meetingName: values.meetingName.trim(),
  meetingUrl: values.meetingUrl.trim(),
  ...toRule(values),
  microphone: values.microphone,
  camera: values.camera,
  summaryEnabled: values.summaryEnabled,
  notifyOnCompletion: values.notifyOnCompletion,
  notifyOnFailure: values.notifyOnFailure,
});

const SHARED = ["startTime", "endTime", "timezone", "summaryEnabled", "notifyOnCompletion", "notifyOnFailure"];

// Only what differs from the saved schedule. An empty object means that nothing changed.
export function toChanges(schedule, values) {
  const changes = {};
  const compare = (key, value) => {
    if (value !== schedule[key]) changes[key] = value;
  };
  compare("meetingName", values.meetingName.trim());
  for (const key of SHARED) compare(key, values[key]);

  if (schedule.type === "ONE_TIME") {
    compare("startDate", values.startDate);
  } else {
    if (values.weekdays.join() !== schedule.weekdays.join()) changes.weekdays = values.weekdays;
    compare("untilDate", untilDateOf(values));
    compare("linkMode", values.linkMode);
  }

  const meetingUrl = values.meetingUrl.trim();
  // In a series with a link per call, links are added to the single calls.
  const linkApplies = !(values.linkMode === "NEW_LINK_EACH_CALL" && schedule.linkMode === "NEW_LINK_EACH_CALL");
  if (linkApplies && isHttpsLink(meetingUrl)) changes.meetingUrl = meetingUrl;
  return changes;
}

// Body of the change preview, or null while there is nothing (complete) to preview.
export function toChangePreviewBody(schedule, values, { fromCallId, overridePolicy }) {
  if (!hasRule(values) || !values.meetingName.trim()) return null;
  const changes = toChanges(schedule, values);
  if (Object.keys(changes).length === 0) return null;
  return { ...changes, ...(fromCallId && { fromCallId }), ...(overridePolicy && { overridePolicy }) };
}
