import { BellRing, LogOut, X } from "lucide-react";
import { useState } from "react";
import { Button } from "../buttons/Button.jsx";
import { IconButton } from "../buttons/IconButton.jsx";

// `onLeave` lets the assistant leave the meeting. While it runs, the button shows it.
export function MentionToast({ title, body, onOpen, onLeave, onClose }) {
  const [isLeaving, setIsLeaving] = useState(false);
  const leave = async () => {
    setIsLeaving(true);
    await onLeave();
    setIsLeaving(false);
  };
  return (
    <div role="alert" className="flex w-96 max-w-[calc(100vw-2rem)] items-start gap-3 rounded-[var(--radius)] border border-border bg-surface p-4 shadow-lg">
      <BellRing size={20} className="mt-0.5 shrink-0 text-blue" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{title}</p>
        <p className="mt-0.5 break-words text-ink-2">{body}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" variant="primary" onClick={onOpen}>
            Open call
          </Button>
          <Button size="sm" variant="danger" icon={LogOut} loading={isLeaving} onClick={leave}>
            Leave now
          </Button>
        </div>
      </div>
      <IconButton icon={X} label="Close" onClick={onClose} />
    </div>
  );
}
