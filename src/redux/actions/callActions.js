import * as callService from "../../services/callService.js";
import { createAppThunk, createFetchThunk } from "../createAppThunk.js";

export const fetchCalls = createFetchThunk("calls/fetchList", ({ query }, options) => callService.getCalls(query, options));
export const fetchCall = createFetchThunk("calls/fetchOne", ({ id }, options) => callService.getCall(id, options));
export const fetchTranscript = createFetchThunk("calls/fetchTranscript", ({ id }, options) => callService.getTranscript(id, options));
export const fetchActiveCalls = createFetchThunk("calls/fetchActive", ({ scheduleId }, options) =>
  callService.getCalls({ scheduleId, scope: "active", limit: 100 }, options),
);

// Not kept in the store: the first is a list of choices in a form, the second a private link.
export const fetchUpcomingDates = createFetchThunk("calls/fetchUpcomingDates", ({ scheduleId }, options) =>
  callService.getCalls({ scheduleId, scope: "upcoming", sortOrder: "asc", limit: 100 }, options),
);
export const fetchCallLink = createFetchThunk("calls/fetchLink", ({ id }, options) => callService.getCallLink(id, options));

export const updateCall = createAppThunk("calls/update", ({ id, changes }) => callService.updateCall(id, changes));
export const skipCall = createAppThunk("calls/skip", (id) => callService.skipCall(id));
export const leaveCall = createAppThunk("calls/leave", (id) => callService.leaveCall(id));
export const deleteCall = createAppThunk("calls/delete", (id) => callService.deleteCall(id));
