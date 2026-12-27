import { getAPI, postAPI } from "./api.js";

export const getNotifications = (params, options) => getAPI("/notifications", { params, ...options });
export const markRead = (id) => postAPI(`/notifications/${id}/read`, undefined, { silent: true });
export const markAllRead = () => postAPI("/notifications/read-all");
