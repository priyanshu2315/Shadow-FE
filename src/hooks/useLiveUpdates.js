import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { sessionEnded } from "../redux/sessionEnded.js";
import { dataChanged, liveConnectionChanged } from "../redux/slices/liveSlice.js";
import { LIVE_EVENTS, openLiveConnection } from "../services/liveService.js";
import { notify } from "../utils/notify.js";

// Moving the demo clock can cause hundreds of events. One reload per interval is enough.
const RELOAD_INTERVAL_MS = 500;
const RECONNECT_DELAY_MS = 1000;

// Keeps the visible data current. Events only say that something changed; the API has the details.
// `onNotification` receives new notifications; keep the function stable.
export function useLiveUpdates(token, onNotification) {
  const dispatch = useDispatch();

  useEffect(() => {
    if (!token) return undefined;
    const socket = openLiveConnection(token);
    let timer = null;
    let reconnectTimer = null;
    const reloadSoon = () => {
      timer ??= setTimeout(() => {
        timer = null;
        dispatch(dataChanged());
      }, RELOAD_INTERVAL_MS);
    };

    socket.on("connect", () => {
      dispatch(liveConnectionChanged(true));
      // Events sent while the connection was down are not repeated.
      reloadSoon();
    });
    socket.on("disconnect", (reason) => {
      dispatch(liveConnectionChanged(false));
      // The server closed this connection, usually because the session ended. Connecting again
      // tells: the answer is then UNAUTHENTICATED. The delay leaves time for a normal sign-out.
      if (reason === "io server disconnect") {
        reconnectTimer = setTimeout(() => socket.connect(), RECONNECT_DELAY_MS);
      }
    });
    socket.on("connect_error", (error) => {
      if (error.message !== "UNAUTHENTICATED") return;
      dispatch(sessionEnded());
      notify.error("Your session has ended. Please sign in again.");
    });
    for (const event of LIVE_EVENTS) socket.on(event, reloadSoon);
    socket.on("notification.created", onNotification);

    return () => {
      clearTimeout(timer);
      clearTimeout(reconnectTimer);
      socket.close();
    };
  }, [dispatch, token, onNotification]);
}
