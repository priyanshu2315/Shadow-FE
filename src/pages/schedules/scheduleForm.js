// Translates between the values of the form and the bodies of the API.

import { CUSTOM_DURATION, DURATIONS } from "../../constants/options.js";
import { rejoinProblem, toDuration, toSeconds } from "../../utils/rejoin.js";
import { addMinutes, clockTimeOf, isClockTime, isLocalDate, localDateOf } from "../../utils/time.js";
import { isHttpsLink } from "../../validation/common.js";

const SUGGESTED_MINUTES = 30;

// The entry of DURATIONS that fits the times of a form.
export function durationOf({ startTime, endTime }) {
  if (!endTime) return SUGGESTED_MINUTES;
  const fits = ({ value }) => value !== CUSTOM_DURATION && isClockTime(startTime) && addMinutes(startTime, value) === endTime;
  return DURATIONS.find(fits)?.value ?? CUSTOM_DURATION;
}

const RIGHT_NOW_MINUTES = 2;

// A short call that starts in a moment. Just before midnight there is no end on the same day.
export function rightNow(now, timezone) {
  const start = now + RIGHT_NOW_MINUTES * 60_000;
  const startTime = clockTimeOf(start, timezone);
  return { startDate: localDateOf(start, timezone), startTime, endTime: addMinutes(startTime, RIGHT_NOW_MINUTES) ?? "" };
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
  photoGalleryId: "",
  // On unless the server cannot write summaries: see onlyAvailable.
  summaryEnabled: true,
  notifyOnCompletion: user.notifyOnCompletion,
  notifyOnFailure: user.notifyOnFailure,
  rejoinAfter: toDuration(),
});

// The answer of GET /schedules/:id/duplicate as form values.
export const copiedSchedule = ({ rejoinAfterSeconds, photoGalleryId, ...values }) => ({
  ...values,
  photoGalleryId: photoGalleryId ?? "",
  rejoinAfter: toDuration(rejoinAfterSeconds),
});

// Switches off what the server cannot do. A copied schedule may still ask for it, and the field is locked.
export const onlyAvailable = (values, { microphone, camera, photoAvatar, summary }) => ({
  ...values,
  microphone: values.microphone && microphone.available,
  camera: values.camera && camera.available,
  photoGalleryId: photoAvatar?.available ? values.photoGalleryId : "",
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
  photoGalleryId: schedule.photoGalleryId ?? "",
  summaryEnabled: schedule.summaryEnabled,
  notifyOnCompletion: schedule.notifyOnCompletion,
  notifyOnFailure: schedule.notifyOnFailure,
  rejoinAfter: toDuration(schedule.rejoinAfterSeconds),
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
  // Left out when empty: servers without photo galleries refuse the field.
  ...(values.photoGalleryId && { photoGalleryId: values.photoGalleryId }),
  summaryEnabled: values.summaryEnabled,
  notifyOnCompletion: values.notifyOnCompletion,
  notifyOnFailure: values.notifyOnFailure,
  rejoinAfterSeconds: toSeconds(values.rejoinAfter),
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
  compare("rejoinAfterSeconds", toSeconds(values.rejoinAfter));
  if (values.photoGalleryId !== (schedule.photoGalleryId ?? "")) changes.photoGalleryId = values.photoGalleryId || null;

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
  if (!hasRule(values) || !values.meetingName.trim() || rejoinProblem(values.rejoinAfter)) return null;
  const changes = toChanges(schedule, values);
  if (Object.keys(changes).length === 0) return null;
  return { ...changes, ...(fromCallId && { fromCallId }), ...(overridePolicy && { overridePolicy }) };
}
