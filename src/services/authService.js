import { postAPI } from "./api.js";

// The sign-in screens show errors next to the form, so these requests are silent.
const silent = { silent: true };

export const register = (body) => postAPI("/auth/register", body, silent);
export const login = (body) => postAPI("/auth/login", body, silent);
export const loginByEmailLink = (token) => postAPI("/auth/email-link", { token }, silent);
export const logout = () => postAPI("/auth/logout", undefined, silent);
export const verifyEmail = (token) => postAPI("/auth/verify-email", { token }, silent);
export const resendVerification = (email) => postAPI("/auth/resend-verification", { email }, silent);
export const forgotPassword = (email) => postAPI("/auth/forgot-password", { email }, silent);
export const resetPassword = (body) => postAPI("/auth/reset-password", body, silent);
