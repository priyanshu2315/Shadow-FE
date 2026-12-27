import { useLayoutEffect, useRef } from "react";

// Opens a native <dialog> while the component is on the page. The browser keeps the focus
// inside, closes it with Esc and gives the focus back afterwards. `onClose` returns false to stay open.
export function useDialog(onClose) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);
  return {
    ref,
    onCancel: (event) => {
      event.preventDefault();
      onClose();
    },
    // Browsers may close a dialog although onCancel prevented it (Esc pressed twice).
    onClose: () => {
      if (ref.current && !ref.current.open && onClose() === false) ref.current.showModal();
    },
  };
}
