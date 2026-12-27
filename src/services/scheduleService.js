import { deleteAPI, getAPI, patchAPI, postAPI } from "./api.js";

const silent = { silent: true };

export const getSchedules = (params, options) => getAPI("/schedules", { params, ...options });
export const getSchedule = (id, options) => getAPI(`/schedules/${id}`, options);
export const getDuplicate = (id, options) => getAPI(`/schedules/${id}/duplicate`, options);
export const previewSchedule = (body, signal) => postAPI("/schedules/preview", body, { signal, silent: true });
export const createSchedule = (body) => postAPI("/schedules", body);
export const previewChanges = (id, body, signal) =>
  postAPI(`/schedules/${id}/changes/preview`, body, { signal, silent: true });
export const updateSchedule = (id, body) => patchAPI(`/schedules/${id}`, body);
export const pauseSchedule = (id) => postAPI(`/schedules/${id}/pause`, undefined, silent);
export const resumeSchedule = (id) => postAPI(`/schedules/${id}/resume`);
export const deleteSchedule = (id) => deleteAPI(`/schedules/${id}`, silent);
export const deleteHistory = (id) => deleteAPI(`/schedules/${id}/history`, silent);
