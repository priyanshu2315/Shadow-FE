import { createSlice, isAnyOf } from "@reduxjs/toolkit";
import { fetchMe, login, loginByEmailLink, register, updateMe } from "../actions/authActions.js";
import { sessionEnded } from "../sessionEnded.js";

// `signedOut`: the user chose to leave, so the next sign-in does not return to the last page.
const initialState = { token: null, expiresAt: null, user: null, signedOut: false };

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {},
  extraReducers: (builder) =>
    builder
      .addCase(sessionEnded, (state, { payload }) => {
        Object.assign(state, initialState, { signedOut: payload?.signedOut ?? false });
      })
      .addMatcher(isAnyOf(login.fulfilled, loginByEmailLink.fulfilled, register.fulfilled), (state, { payload }) => {
        // After registering, the token is null when the email address must be confirmed first.
        if (!payload.token) return;
        Object.assign(state, { token: payload.token, expiresAt: payload.expiresAt, user: payload.user, signedOut: false });
      })
      .addMatcher(isAnyOf(fetchMe.fulfilled, updateMe.fulfilled), (state, { payload }) => {
        if (state.token) state.user = payload;
      }),
});

export default authSlice.reducer;
