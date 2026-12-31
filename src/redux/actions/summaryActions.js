import * as summaryService from "../../services/summaryService.js";
import { createAppThunk, createFetchThunk } from "../createAppThunk.js";

export const fetchSummaries = createFetchThunk("summaries/fetchList", ({ query }, options) =>
  summaryService.getSummaries(query, options),
);
export const fetchSummary = createFetchThunk("summaries/fetchOne", ({ callId }, options) =>
  summaryService.getSummary(callId, options),
);
export const createSummary = createAppThunk("summaries/create", (callId) => summaryService.createSummary(callId));
export const retrySummary = createAppThunk("summaries/retry", (callId) => summaryService.retrySummary(callId));
export const deleteSummary = createAppThunk("summaries/delete", (callId) => summaryService.deleteSummary(callId));
