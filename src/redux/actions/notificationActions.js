import * as notificationService from "../../services/notificationService.js";
import { createAppThunk, createFetchThunk } from "../createAppThunk.js";

export const fetchNotifications = createFetchThunk("notifications/fetchList", ({ query }, options) =>
  notificationService.getNotifications(query, options),
);
// For the bell in the top bar.
export const fetchRecentNotifications = createFetchThunk("notifications/fetchRecent", (_arg, options) =>
  notificationService.getNotifications({ limit: 10 }, options),
);
export const markNotificationRead = createAppThunk("notifications/markRead", (id) => notificationService.markRead(id));
export const markAllNotificationsRead = createAppThunk("notifications/markAllRead", () => notificationService.markAllRead());
