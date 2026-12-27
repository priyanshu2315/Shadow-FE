import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

// Loads data into the store. Loads again when `arg` changes, and quietly after every live update.
// The previous request is cancelled each time. Returns a function that tries again.
export function useFetch(thunk, arg = {}) {
  const dispatch = useDispatch();
  const version = useSelector((state) => state.live.version);
  const [attempt, setAttempt] = useState(0);
  const key = JSON.stringify(arg);
  const shown = useRef(null);

  useEffect(() => {
    const wanted = `${attempt}:${key}`;
    const promise = dispatch(thunk({ ...JSON.parse(key), background: shown.current === wanted }));
    promise.then((action) => {
      if (!action.meta.aborted) shown.current = wanted;
    });
    return () => promise.abort();
  }, [dispatch, thunk, key, attempt, version]);

  return useCallback(() => setAttempt((value) => value + 1), []);
}
