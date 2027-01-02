import * as galleryService from "../../services/galleryService.js";
import { createAppThunk, createFetchThunk } from "../createAppThunk.js";

export const fetchGalleries = createFetchThunk("galleries/fetchList", (_arg, options) => galleryService.getGalleries(options));
// With the photos. Used with useLocalFetch, so they never stay in the store.
export const fetchGallery = createFetchThunk("galleries/fetchOne", ({ id }, options) => galleryService.getGallery(id, options));
export const createGallery = createAppThunk("galleries/create", (body) => galleryService.createGallery(body));
export const deleteGallery = createAppThunk("galleries/delete", (id) => galleryService.deleteGallery(id));
