import { useSelector } from "react-redux";
import { CallActions } from "./CallActions.jsx";

// "Leave now" for the running call of a schedule, nothing without one. The page loads the calls
// with useActiveCalls.
export function ActiveCallActions({ scheduleId }) {
  const call = useSelector((state) => state.calls.active.list.find((active) => active.scheduleId === scheduleId));
  return call ? <CallActions call={call} size="sm" compact /> : null;
}
