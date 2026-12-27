import { getAPI, patchAPI, postAPI } from "./api.js";

export const getSimulation = (options) => getAPI("/simulation", options);
export const updateSettings = (settings) => patchAPI("/simulation", settings);
export const advanceClock = (body) => postAPI("/simulation/clock/advance", body);
export const reset = (withDemoData) => postAPI("/simulation/reset", { withDemoData }, { silent: true });
export const sendCallEvent = (callId, body) => postAPI(`/simulation/calls/${callId}/events`, body);
