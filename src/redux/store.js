import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { FLUSH, PAUSE, PERSIST, PURGE, REGISTER, REHYDRATE, persistReducer, persistStore } from "redux-persist";
import { attachStore } from "./axiosClient.js";
import { sessionEnded } from "./sessionEnded.js";
import authReducer from "./slices/authSlice.js";
import bridgeReducer from "./slices/bridgeSlice.js";
import callReducer from "./slices/callSlice.js";
import dashboardReducer from "./slices/dashboardSlice.js";
import galleryReducer from "./slices/gallerySlice.js";
import liveReducer from "./slices/liveSlice.js";
import notificationReducer from "./slices/notificationSlice.js";
import scheduleReducer from "./slices/scheduleSlice.js";
import simulationReducer from "./slices/simulationSlice.js";
import summaryReducer from "./slices/summarySlice.js";

// redux-persist expects promises. Its own localStorage file is CommonJS and breaks with Vite.
const storage = {
  getItem: async (key) => localStorage.getItem(key),
  setItem: async (key, value) => localStorage.setItem(key, value),
  removeItem: async (key) => localStorage.removeItem(key),
};

const PERSIST_KEY = "shadow";
export const AUTH_STORAGE_KEY = `persist:${PERSIST_KEY}`;

const appReducer = combineReducers({
  // Only the session is kept in the browser. Meeting data always comes from the API.
  auth: persistReducer({ key: PERSIST_KEY, storage, whitelist: ["token", "expiresAt", "user"] }, authReducer),
  bridge: bridgeReducer,
  calls: callReducer,
  dashboard: dashboardReducer,
  galleries: galleryReducer,
  live: liveReducer,
  notifications: notificationReducer,
  schedules: scheduleReducer,
  simulation: simulationReducer,
  summaries: summaryReducer,
});

// The next user of this browser must not see anything of the previous one.
const rootReducer = (state, action) =>
  appReducer(sessionEnded.match(action) ? { auth: state.auth } : state, action);

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: { ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER] },
    }),
});

attachStore(store);

export const persistor = persistStore(store);
