import { getAPI, patchAPI, postAPI } from "./api.js";

export const getMe = () => getAPI("/users/me", { silent: true });
export const updateMe = (changes) => patchAPI("/users/me", changes);
export const changePassword = (body) => postAPI("/users/me/password", body, { silent: true });
