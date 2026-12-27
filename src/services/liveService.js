import { io } from "socket.io-client";
import { SOCKET_URL } from "../constants/env.js";

export const LIVE_EVENTS = [
  "call.updated",
  "schedule.updated",
  "summary.updated",
  "notification.created",
  "simulation.updated",
];

export const openLiveConnection = (token) => io(SOCKET_URL, { auth: { token } });
