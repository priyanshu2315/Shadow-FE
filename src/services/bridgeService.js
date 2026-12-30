import { toBridgeError } from "../constants/bridge.js";
import { deleteAPI, getAPI, postAPI, putAPI } from "./api.js";

const silent = { silent: true };
// In live mode the server opens Bridge in a browser to check the token. That takes up to 20 seconds.
const tokenCheck = { silent: true, timeout: 45_000 };
const explain = (request) => request.catch((error) => Promise.reject(toBridgeError(error)));

export const getConfig = (options) => getAPI("/bridge/config", options);
export const getConnection = (options) => getAPI("/bridge/connection", options);
// The agent token travels only in the body. The Authorization header always holds the Shadow session.
export const testConnection = (agentToken) =>
  explain(postAPI("/bridge/connection/test", { agentToken: agentToken.trim() }, tokenCheck));
// Checks the token that is already saved on the server.
export const checkConnection = () => explain(postAPI("/bridge/connection/check", undefined, tokenCheck));
export const saveConnection = (agentToken) =>
  explain(putAPI("/bridge/connection", { agentToken: agentToken.trim() }, tokenCheck));
export const getImpact = (options) => getAPI("/bridge/connection/impact", options);
export const disconnect = () => deleteAPI("/bridge/connection", silent);
