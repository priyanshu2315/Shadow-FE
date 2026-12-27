import * as bridgeService from "../../services/bridgeService.js";
import { createAppThunk, createFetchThunk } from "../createAppThunk.js";

export const fetchBridgeConfig = createFetchThunk("bridge/fetchConfig", (_arg, options) => bridgeService.getConfig(options));
export const fetchConnection = createFetchThunk("bridge/fetchConnection", (_arg, options) => bridgeService.getConnection(options));
export const fetchImpact = createFetchThunk("bridge/fetchImpact", (_arg, options) => bridgeService.getImpact(options));
export const testConnection = createAppThunk("bridge/test", (credentials) => bridgeService.testConnection(credentials));
export const saveConnection = createAppThunk("bridge/save", (credentials) => bridgeService.saveConnection(credentials));
export const disconnectBridge = createAppThunk("bridge/disconnect", () => bridgeService.disconnect());
