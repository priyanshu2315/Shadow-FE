import { X } from "lucide-react";
import { useId } from "react";
import { useDialog } from "../../hooks/useDialog.js";
import { IconButton } from "../buttons/IconButton.jsx";

// Render it only while it should be open.
export function Modal({ title, onClose, children }) {
  const dialog = useDialog(onClose);
  const titleId = useId();
  return (
    <dialog
      {...dialog}
      aria-labelledby={titleId}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-[var(--radius-lg)] bg-surface text-ink shadow-[var(--sh-lg)]"
    >
      <header className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
        <h2 id={titleId} className="pt-1.5 text-base">
          {title}
        </h2>
        <IconButton icon={X} label="Close" onClick={onClose} />
      </header>
      <div className="p-5">{children}</div>
    </dialog>
  );
}
