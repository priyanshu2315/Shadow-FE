import * as authService from "../../services/authService.js";
import * as userService from "../../services/userService.js";
import { createAppThunk } from "../createAppThunk.js";

export const register = createAppThunk("auth/register", (body) => authService.register(body));
export const login = createAppThunk("auth/login", (body) => authService.login(body));
export const loginByEmailLink = createAppThunk("auth/loginByEmailLink", (token) => authService.loginByEmailLink(token));
export const logout = createAppThunk("auth/logout", () => authService.logout());
export const verifyEmail = createAppThunk("auth/verifyEmail", (token) => authService.verifyEmail(token));
export const resendVerification = createAppThunk("auth/resendVerification", (email) => authService.resendVerification(email));
export const forgotPassword = createAppThunk("auth/forgotPassword", (email) => authService.forgotPassword(email));
export const resetPassword = createAppThunk("auth/resetPassword", (body) => authService.resetPassword(body));

export const fetchMe = createAppThunk("auth/fetchMe", () => userService.getMe());
export const updateMe = createAppThunk("auth/updateMe", (changes) => userService.updateMe(changes));
export const changePassword = createAppThunk("auth/changePassword", (body) => userService.changePassword(body));
