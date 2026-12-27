import { createSlice, isAnyOf } from "@reduxjs/toolkit";
import {
  fetchNotifications,
  fetchRecentNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../actions/notificationActions.js";
import { addItemCases, addListCases, itemState, listState } from "../sliceHelpers.js";

const markRead = (state, matches) => {
  const readAt = new Date().toISOString();
  for (const item of [...state.list, ...(state.recent.data?.array ?? [])]) {
    if (matches(item)) item.readAt ??= readAt;
  }
};

const notificationSlice = createSlice({
  name: "notifications",
  initialState: { ...listState, recent: itemState, unreadCount: 0 },
  reducers: {
    clearNotifications: (state) => ({ ...state, ...listState }),
  },
  extraReducers: (builder) => {
    addListCases(builder, fetchNotifications);
    addItemCases(builder, fetchRecentNotifications, (state) => state.recent);
    builder
      .addCase(markNotificationRead.fulfilled, (state, { payload, meta }) => {
        state.unreadCount = payload.unreadCount;
        markRead(state, (item) => item.id === meta.arg);
      })
      .addCase(markAllNotificationsRead.fulfilled, (state, { payload }) => {
        state.unreadCount = payload.unreadCount;
        markRead(state, () => true);
      })
      .addMatcher(isAnyOf(fetchNotifications.fulfilled, fetchRecentNotifications.fulfilled), (state, { payload }) => {
        state.unreadCount = payload.unreadCount;
      });
  },
});

export const { clearNotifications } = notificationSlice.actions;
export default notificationSlice.reducer;
