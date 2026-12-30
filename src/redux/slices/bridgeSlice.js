import { createSlice } from "@reduxjs/toolkit";
import { checkConnection, disconnectBridge, fetchBridgeConfig, fetchConnection, saveConnection } from "../actions/bridgeActions.js";
import { addItemCases, itemState } from "../sliceHelpers.js";

const bridgeSlice = createSlice({
  name: "bridge",
  // `tokenSavedAt`: `lastVerifiedAt` of the connection that was saved with a token in this visit.
  initialState: { config: itemState, connection: itemState, tokenSavedAt: null },
  reducers: {},
  extraReducers: (builder) => {
    addItemCases(builder, fetchBridgeConfig, (state) => state.config);
    addItemCases(builder, fetchConnection, (state) => state.connection);
    builder
      .addCase(saveConnection.fulfilled, (state, { payload }) => {
        Object.assign(state.connection, { data: payload, loaded: true, error: null });
        state.tokenSavedAt = payload.lastVerifiedAt;
      })
      .addCase(checkConnection.fulfilled, (state, { payload }) => {
        // Still the same token, only verified again.
        if (state.tokenSavedAt !== null && state.tokenSavedAt === state.connection.data?.lastVerifiedAt) {
          state.tokenSavedAt = payload.lastVerifiedAt;
        }
        Object.assign(state.connection, { data: payload, loaded: true, error: null });
      })
      .addCase(disconnectBridge.fulfilled, (state, { payload }) => {
        Object.assign(state.connection, { data: payload.connection, loaded: true, error: null });
        state.tokenSavedAt = null;
      });
  },
});

export default bridgeSlice.reducer;
