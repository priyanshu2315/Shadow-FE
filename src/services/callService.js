import { withoutSortBy } from "../utils/query.js";
import { deleteAPI, getAPI, patchAPI, postAPI } from "./api.js";

const silent = { silent: true };

export const getCalls = (params, options) => getAPI("/calls", { params: withoutSortBy(params), ...options });
export const getCall = (id, options) => getAPI(`/calls/${id}`, options);
export const getCallLink = (id, options) => getAPI(`/calls/${id}/link`, options);
export const getTranscript = (id, options) => getAPI(`/calls/${id}/transcript`, options);
export const updateCall = (id, changes) => patchAPI(`/calls/${id}`, changes, silent);
export const skipCall = (id) => postAPI(`/calls/${id}/skip`, undefined, silent);
export const leaveCall = (id) => postAPI(`/calls/${id}/leave`, undefined, silent);
export const deleteCall = (id) => deleteAPI(`/calls/${id}`, silent);
