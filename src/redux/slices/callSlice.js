import { createSlice } from "@reduxjs/toolkit";
import { fetchActiveCalls, fetchCalls, fetchCall, fetchTranscript } from "../actions/callActions.js";
import { addItemCases, addListCases, itemState, listState } from "../sliceHelpers.js";

const callSlice = createSlice({
  name: "calls",
  initialState: { ...listState, current: itemState, transcript: itemState, active: listState },
  reducers: {
    clearCalls: (state) => ({ ...state, ...listState }),
    clearCurrentCall: (state) => ({ ...state, current: itemState, transcript: itemState }),
    clearActiveCalls: (state) => ({ ...state, active: listState }),
  },
  extraReducers: (builder) => {
    addListCases(builder, fetchCalls);
    addListCases(builder, fetchActiveCalls, (state) => state.active);
    addItemCases(builder, fetchCall, (state) => state.current);
    addItemCases(builder, fetchTranscript, (state) => state.transcript);
  },
});

export const { clearCalls, clearCurrentCall, clearActiveCalls } = callSlice.actions;
export default callSlice.reducer;
