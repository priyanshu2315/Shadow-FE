import { createSlice } from "@reduxjs/toolkit";
import { fetchSummaries, fetchSummary } from "../actions/summaryActions.js";
import { addItemCases, addListCases, itemState, listState } from "../sliceHelpers.js";

const summarySlice = createSlice({
  name: "summaries",
  initialState: { ...listState, current: itemState },
  reducers: {
    clearSummaries: (state) => ({ ...state, ...listState }),
    clearCurrentSummary: (state) => ({ ...state, current: itemState }),
  },
  extraReducers: (builder) => {
    addListCases(builder, fetchSummaries);
    addItemCases(builder, fetchSummary, (state) => state.current);
  },
});

export const { clearSummaries, clearCurrentSummary } = summarySlice.actions;
export default summarySlice.reducer;
