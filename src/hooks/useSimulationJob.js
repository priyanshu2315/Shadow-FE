import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchSimulation } from "../redux/actions/simulationActions.js";
import { dataChanged } from "../redux/slices/liveSlice.js";
import { notify } from "../utils/notify.js";

const POLL_MS = 2000;

// Moving the demo clock runs in the background. This waits for the end and then reloads the data,
// also when the live connection is down.
export function useSimulationJob() {
  const dispatch = useDispatch();
  const status = useSelector((state) => state.simulation.data?.job.status);
  const previous = useRef(status);

  useEffect(() => {
    const wasRunning = previous.current === "RUNNING";
    previous.current = status;
    if (wasRunning && status === "FAILED") notify.error("The simulation stopped because of a problem. Please try again.");
    if (wasRunning && status !== undefined && status !== "RUNNING") dispatch(dataChanged());
    if (status !== "RUNNING") return undefined;
    const timer = setInterval(() => dispatch(fetchSimulation({ background: true })), POLL_MS);
    return () => clearInterval(timer);
  }, [dispatch, status]);

  return status === "RUNNING";
}
