import { createSlice } from "@reduxjs/toolkit";
import { disconnectBridge, fetchBridgeConfig, fetchConnection, saveConnection } from "../actions/bridgeActions.js";
import { addItemCases, itemState } from "../sliceHelpers.js";

const bridgeSlice = createSlice({
  name: "bridge",
  initialState: { config: itemState, connection: itemState },
  reducers: {},
  extraReducers: (builder) => {
    addItemCases(builder, fetchBridgeConfig, (state) => state.config);
    addItemCases(builder, fetchConnection, (state) => state.connection);
    builder
      .addCase(saveConnection.fulfilled, (state, { payload }) => {
        Object.assign(state.connection, { data: payload, loaded: true, error: null });
      })
      .addCase(disconnectBridge.fulfilled, (state, { payload }) => {
        Object.assign(state.connection, { data: payload.connection, loaded: true, error: null });
      });
  },
});

export default bridgeSlice.reducer;
