import * as scheduleService from "../../services/scheduleService.js";
import { createAppThunk, createFetchThunk } from "../createAppThunk.js";

export const fetchSchedules = createFetchThunk("schedules/fetchList", ({ query }, options) =>
  scheduleService.getSchedules(query, options),
);
export const fetchSchedule = createFetchThunk("schedules/fetchOne", ({ id }, options) => scheduleService.getSchedule(id, options));
export const fetchDuplicate = createFetchThunk("schedules/fetchDuplicate", ({ id }, options) =>
  scheduleService.getDuplicate(id, options),
);

export const previewSchedule = createAppThunk("schedules/preview", (body, { signal }) =>
  scheduleService.previewSchedule(body, signal),
);
export const previewScheduleChanges = createAppThunk("schedules/previewChanges", ({ id, body }, { signal }) =>
  scheduleService.previewChanges(id, body, signal),
);

export const createSchedule = createAppThunk("schedules/create", (body) => scheduleService.createSchedule(body));
export const updateSchedule = createAppThunk("schedules/update", ({ id, body }) => scheduleService.updateSchedule(id, body));
export const pauseSchedule = createAppThunk("schedules/pause", (id) => scheduleService.pauseSchedule(id));
export const resumeSchedule = createAppThunk("schedules/resume", (id) => scheduleService.resumeSchedule(id));
export const deleteSchedule = createAppThunk("schedules/delete", (id) => scheduleService.deleteSchedule(id));
export const deleteScheduleHistory = createAppThunk("schedules/deleteHistory", (id) => scheduleService.deleteHistory(id));
