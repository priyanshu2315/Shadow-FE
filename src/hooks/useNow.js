import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

// The current time as the backend sees it. In simulation every user has a demo clock.
export function useNow() {
  const offsetMs = useSelector((state) => state.simulation.data?.offsetMs ?? 0);
  const [realTime, setRealTime] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setRealTime(Date.now()), 5000);
    return () => clearInterval(timer);
  }, []);
  return new Date(realTime + offsetMs);
}
