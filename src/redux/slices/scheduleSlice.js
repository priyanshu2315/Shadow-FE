import { createSlice } from "@reduxjs/toolkit";
import { fetchSchedules, fetchSchedule } from "../actions/scheduleActions.js";
import { addItemCases, addListCases, itemState, listState } from "../sliceHelpers.js";

const scheduleSlice = createSlice({
  name: "schedules",
  initialState: { ...listState, current: itemState },
  reducers: {
    clearSchedules: (state) => ({ ...state, ...listState }),
    clearCurrentSchedule: (state) => ({ ...state, current: itemState }),
  },
  extraReducers: (builder) => {
    addListCases(builder, fetchSchedules);
    addItemCases(builder, fetchSchedule, (state) => state.current);
  },
});

export const { clearSchedules, clearCurrentSchedule } = scheduleSlice.actions;
export default scheduleSlice.reducer;
