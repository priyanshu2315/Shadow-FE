import { createSlice } from "@reduxjs/toolkit";
import { fetchCalls, fetchCall } from "../actions/callActions.js";
import { addItemCases, addListCases, itemState, listState } from "../sliceHelpers.js";

const callSlice = createSlice({
  name: "calls",
  initialState: { ...listState, current: itemState },
  reducers: {
    clearCalls: (state) => ({ ...state, ...listState }),
    clearCurrentCall: (state) => ({ ...state, current: itemState }),
  },
  extraReducers: (builder) => {
    addListCases(builder, fetchCalls);
    addItemCases(builder, fetchCall, (state) => state.current);
  },
});

export const { clearCalls, clearCurrentCall } = callSlice.actions;
export default callSlice.reducer;
