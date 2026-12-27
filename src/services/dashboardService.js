import { getAPI } from "./api.js";

export const getDashboard = (options) => getAPI("/dashboard", options);
