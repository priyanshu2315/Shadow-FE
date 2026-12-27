import { deleteAPI, getAPI, postAPI, putAPI } from "./api.js";

const silent = { silent: true };

export const getConfig = (options) => getAPI("/bridge/config", options);
export const getConnection = (options) => getAPI("/bridge/connection", options);
export const testConnection = (credentials) => postAPI("/bridge/connection/test", credentials, silent);
export const saveConnection = (credentials) => putAPI("/bridge/connection", credentials, silent);
export const getImpact = (options) => getAPI("/bridge/connection/impact", options);
export const disconnect = () => deleteAPI("/bridge/connection", silent);
