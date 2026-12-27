import axios from "axios";
import { API_URL } from "../constants/env.js";
import { notify } from "../utils/notify.js";
import { sessionEnded } from "./sessionEnded.js";

export const client = axios.create({ baseURL: API_URL, timeout: 20_000 });

// The store imports the slices, the slices import the services, the services import this file.
// Handing the store over at startup avoids a circular import.
let store;
export const attachStore = (value) => {
  store = value;
};

client.interceptors.request.use((config) => {
  const token = store?.getState().auth.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

function normalise({ response }) {
  if (!response) {
    return { status: 0, code: "NETWORK_ERROR", message: "The server cannot be reached. Check your connection and try again." };
  }
  return {
    status: response.status,
    code: response.data?.code ?? "UNKNOWN",
    message: response.data?.error ?? "Something went wrong. Please try again.",
  };
}

// Success: returns what is inside `data`. Error: rejects with { status, code, message } and shows
// it, unless the request was sent with `silent` because the screen shows the message itself.
client.interceptors.response.use(
  (response) => response.data?.data ?? null,
  (error) => {
    if (axios.isCancel(error)) return Promise.reject({ code: "ERR_CANCELED" });

    const problem = normalise(error);
    if (problem.status === 401 && problem.code !== "INVALID_LOGIN") {
      const token = store?.getState().auth.token;
      // A late answer to a request of the previous session must not end the new one.
      if (token && error.config.headers.Authorization === `Bearer ${token}`) {
        store.dispatch(sessionEnded());
        notify.error("Your session has ended. Please sign in again.");
      }
    } else if (!error.config?.silent) {
      notify.error(problem.message);
    }
    return Promise.reject(problem);
  },
);
