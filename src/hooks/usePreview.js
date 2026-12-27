import { useDebounce } from "./useDebounce.js";
import { useLocalFetch } from "./useLocalFetch.js";

const DELAY_MS = 400;

// Asks the API what a form would do, a moment after the last change. `body` is null while the
// form is incomplete.
export function usePreview(thunk, body) {
  const settled = useDebounce(JSON.stringify(body), DELAY_MS);
  const isSettled = settled === JSON.stringify(body);
  const preview = useLocalFetch(thunk, JSON.parse(settled));
  return { ...preview, loading: preview.loading || !isSettled };
}
