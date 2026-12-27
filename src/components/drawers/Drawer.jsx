import { X } from "lucide-react";
import { useId } from "react";
import { useDialog } from "../../hooks/useDialog.js";
import { IconButton } from "../buttons/IconButton.jsx";

const SIDES = { left: "mr-auto", right: "ml-auto" };

// Render it only while it should be open. A click outside closes it.
export function Drawer({ title, side = "right", dark = false, onClose, children }) {
  const dialog = useDialog(onClose);
  const titleId = useId();
  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- Esc closes it too
    <dialog
      {...dialog}
      aria-labelledby={titleId}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className={`my-0 h-dvh max-h-none w-80 max-w-[calc(100%-3rem)] shadow-[var(--sh-lg)] sm:w-96 ${SIDES[side]} ${dark ? "bg-navy text-white" : "bg-surface text-ink"}`}
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between gap-3 px-5 py-3">
          <h2 id={titleId} className="text-base">
            {title}
          </h2>
          <IconButton icon={X} label="Close" onClick={onClose} className={dark ? "text-white hover:bg-navy-3 hover:text-white" : ""} />
        </header>
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</div>
      </div>
    </dialog>
  );
}
