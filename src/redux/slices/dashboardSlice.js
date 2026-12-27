import { createSlice } from "@reduxjs/toolkit";
import { fetchDashboard } from "../actions/dashboardActions.js";
import { addItemCases, itemState } from "../sliceHelpers.js";

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState: itemState,
  reducers: {},
  extraReducers: (builder) => addItemCases(builder, fetchDashboard),
});

export default dashboardSlice.reducer;
