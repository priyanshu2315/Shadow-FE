import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { fetchActiveCalls } from "../redux/actions/callActions.js";
import { clearActiveCalls } from "../redux/slices/callSlice.js";
import { useFetch } from "./useFetch.js";

// Loads the calls that are running now, of one schedule or of all. ActiveCallActions shows them.
export function useActiveCalls(scheduleId) {
  const dispatch = useDispatch();
  useFetch(fetchActiveCalls, { scheduleId });
  useEffect(
    () => () => {
      dispatch(clearActiveCalls());
    },
    [dispatch],
  );
}
