import { withoutSortBy } from "../utils/query.js";
import { deleteAPI, getAPI, postAPI } from "./api.js";

export const getSummaries = (params, options) =>
  getAPI("/summaries", { params: withoutSortBy(params), ...options });
export const getSummary = (callId, options) => getAPI(`/summaries/${callId}`, options);
export const retrySummary = (callId) => postAPI(`/summaries/${callId}/retry`);
export const deleteSummary = (callId) => deleteAPI(`/summaries/${callId}`, { silent: true });
