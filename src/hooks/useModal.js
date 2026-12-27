import { useCallback, useState } from "react";

// `value` is what the dialog was opened for, for example a call. null means closed.
export function useModal(initial = null) {
  const [value, setValue] = useState(initial);
  const open = useCallback((next = true) => setValue(next), []);
  const close = useCallback(() => setValue(null), []);
  return { value, isOpen: value !== null, open, close };
}
