import * as bridgeService from "../../services/bridgeService.js";
import { createAppThunk, createFetchThunk } from "../createAppThunk.js";

export const fetchBridgeConfig = createFetchThunk("bridge/fetchConfig", (_arg, options) => bridgeService.getConfig(options));
export const fetchConnection = createFetchThunk("bridge/fetchConnection", (_arg, options) => bridgeService.getConnection(options));
export const fetchImpact = createFetchThunk("bridge/fetchImpact", (_arg, options) => bridgeService.getImpact(options));
// Both receive a function that returns the agent token. The argument of a thunk becomes part of its
// Redux actions, and the token itself must never get there.
export const testConnection = createAppThunk("bridge/test", (readToken) => bridgeService.testConnection(readToken()));
export const saveConnection = createAppThunk("bridge/save", (readToken) => bridgeService.saveConnection(readToken()));
export const checkConnection = createAppThunk("bridge/check", () => bridgeService.checkConnection());
export const disconnectBridge = createAppThunk("bridge/disconnect", () => bridgeService.disconnect());
