import { createSlice, isAnyOf } from "@reduxjs/toolkit";
import { checkConnection, disconnectBridge, saveConnection } from "../actions/bridgeActions.js";
import { deleteCall, leaveCall, skipCall, updateCall } from "../actions/callActions.js";
import { createGallery, deleteGallery } from "../actions/galleryActions.js";
import {
  createSchedule,
  deleteSchedule,
  deleteScheduleHistory,
  pauseSchedule,
  resumeSchedule,
  updateSchedule,
} from "../actions/scheduleActions.js";
import { sendCallEvent } from "../actions/simulationActions.js";
import { createSummary, deleteSummary, retrySummary } from "../actions/summaryActions.js";

const MUTATIONS = [
  saveConnection,
  checkConnection,
  disconnectBridge,
  createSchedule,
  updateSchedule,
  pauseSchedule,
  resumeSchedule,
  deleteSchedule,
  deleteScheduleHistory,
  updateCall,
  skipCall,
  leaveCall,
  deleteCall,
  sendCallEvent,
  createSummary,
  retrySummary,
  deleteSummary,
  createGallery,
  deleteGallery,
];

// `version` grows whenever data on the server has changed. useFetch then reloads what is visible.
const liveSlice = createSlice({
  name: "live",
  initialState: { connected: false, version: 0 },
  reducers: {
    dataChanged: (state) => {
      state.version += 1;
    },
    liveConnectionChanged: (state, { payload }) => {
      state.connected = payload;
    },
  },
  extraReducers: (builder) =>
    builder
      .addMatcher(isAnyOf(...MUTATIONS.map((thunk) => thunk.fulfilled)), (state) => {
        state.version += 1;
      })
      // The record has moved on since it was loaded, so show its current state.
      .addMatcher(isAnyOf(...MUTATIONS.map((thunk) => thunk.rejected)), (state, { payload }) => {
        if (payload?.status === 409 || payload?.code === "BRIDGE_NOT_CONNECTED") state.version += 1;
      }),
});

export const { dataChanged, liveConnectionChanged } = liveSlice.actions;
export default liveSlice.reducer;
