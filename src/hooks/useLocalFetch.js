import { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";

// Loads data that belongs to one form or dialog only, so it is not kept in the store.
// Nothing is loaded while `arg` is null. During a reload `data` still holds the last answer.
export function useLocalFetch(thunk, arg) {
  const dispatch = useDispatch();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ key: null, data: null, error: null });
  const argKey = arg ? JSON.stringify(arg) : null;
  const key = argKey && `${attempt}:${argKey}`;

  useEffect(() => {
    if (!argKey) return undefined;
    const promise = dispatch(thunk(JSON.parse(argKey)));
    promise.then((action) => {
      if (action.meta.aborted) return;
      const succeeded = thunk.fulfilled.match(action);
      setResult({ key, data: succeeded ? action.payload : null, error: succeeded ? null : action.payload });
    });
    return () => promise.abort();
  }, [dispatch, thunk, argKey, key]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);
  return { data: result.data, error: result.error, loading: key !== null && result.key !== key, reload };
}
