import { deleteAPI, getAPI, postAPI } from "./api.js";

// The server decodes and encodes every photo again, which can take longer than other requests.
const SAVE_TIMEOUT_MS = 60_000;

export const getGalleries = (options) => getAPI("/photo-galleries", options);
export const getGallery = (id, options) => getAPI(`/photo-galleries/${id}`, options);
export const createGallery = (body) => postAPI("/photo-galleries", body, { timeout: SAVE_TIMEOUT_MS, silent: true });
export const deleteGallery = (id) => deleteAPI(`/photo-galleries/${id}`, { silent: true });
