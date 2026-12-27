import { createAction } from "@reduxjs/toolkit";

// Sign-out, or the API no longer accepts the token. Clears the data of this user everywhere.
export const sessionEnded = createAction("auth/sessionEnded");
