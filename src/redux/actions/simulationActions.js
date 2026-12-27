import * as simulationService from "../../services/simulationService.js";
import { createAppThunk, createFetchThunk } from "../createAppThunk.js";

// Remembers how far the demo clock is ahead, so the screen can keep counting (useNow).
const withOffset = async (request) => {
  const state = await request;
  return { ...state, offsetMs: Date.parse(state.now) - Date.now() };
};

export const fetchSimulation = createFetchThunk("simulation/fetch", (_arg, options) =>
  withOffset(simulationService.getSimulation(options)),
);
export const updateSimulation = createAppThunk("simulation/update", (settings) =>
  withOffset(simulationService.updateSettings(settings)),
);
export const advanceClock = createAppThunk("simulation/advance", (body) => withOffset(simulationService.advanceClock(body)));
export const resetSimulation = createAppThunk("simulation/reset", (withDemoData) =>
  withOffset(simulationService.reset(withDemoData)),
);
export const sendCallEvent = createAppThunk("simulation/callEvent", ({ callId, body }) =>
  simulationService.sendCallEvent(callId, body),
);
