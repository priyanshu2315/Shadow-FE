import { createSlice, isAnyOf } from "@reduxjs/toolkit";
import { advanceClock, fetchSimulation, resetSimulation, updateSimulation } from "../actions/simulationActions.js";
import { addItemCases, itemState } from "../sliceHelpers.js";

const simulationSlice = createSlice({
  name: "simulation",
  initialState: itemState,
  reducers: {},
  extraReducers: (builder) => {
    addItemCases(builder, fetchSimulation);
    builder.addMatcher(
      isAnyOf(updateSimulation.fulfilled, advanceClock.fulfilled, resetSimulation.fulfilled),
      (state, { payload }) => {
        // An older GET that is still on its way must not overwrite this newer answer.
        Object.assign(state, { data: payload, loaded: true, loading: false, error: null, requestId: null });
      },
    );
  },
});

export default simulationSlice.reducer;
