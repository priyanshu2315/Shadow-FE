import { BellRing, X } from "lucide-react";
import { Button } from "../buttons/Button.jsx";
import { IconButton } from "../buttons/IconButton.jsx";

export function MentionToast({ title, body, onOpen, onClose }) {
  return (
    <div role="alert" className="flex w-96 max-w-[calc(100vw-2rem)] items-start gap-3 rounded-[var(--radius)] border border-border bg-surface p-4 shadow-lg">
      <BellRing size={20} className="mt-0.5 shrink-0 text-blue" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{title}</p>
        <p className="mt-0.5 break-words text-ink-2">{body}</p>
        <Button size="sm" variant="primary" className="mt-3" onClick={onOpen}>
          Open call
        </Button>
      </div>
      <IconButton icon={X} label="Close" onClick={onClose} />
    </div>
  );
}
