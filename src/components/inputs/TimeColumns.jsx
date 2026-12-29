import { useLayoutEffect, useRef, useState } from "react";
import { isClockTime } from "../../utils/time.js";
import { Button } from "../buttons/Button.jsx";

const pad = (number) => String(number).padStart(2, "0");
const HOURS = Array.from({ length: 12 }, (_, index) => ({ value: index, label: String(index || 12) }));
const MINUTES = Array.from({ length: 60 }, (_, minute) => ({ value: minute, label: pad(minute) }));
const HALVES = [
  { value: "AM", label: "AM" },
  { value: "PM", label: "PM" },
];

// `hour` is 0 to 11, where 0 is shown as 12.
const toParts = (time) => ({
  hour: Number(time.slice(0, 2)) % 12,
  minute: Number(time.slice(3)),
  half: Number(time.slice(0, 2)) < 12 ? "AM" : "PM",
});
// Until the user says otherwise, 7 to 11 is in the morning and 12 to 6 in the afternoon.
const toTime = ({ hour, minute = 0, half = hour >= 7 ? "AM" : "PM" }) => `${pad(hour + (half === "PM" ? 12 : 0))}:${pad(minute)}`;

function Column({ label, options, value, onSelect, onKeyDown }) {
  const list = useRef(null);
  const focusable = options.some((option) => option.value === value) ? value : options[0].value;

  // Shows the chosen entry in the middle when the panel opens.
  useLayoutEffect(() => {
    const chosen = list.current.querySelector('[aria-pressed="true"]');
    if (chosen) list.current.scrollTop = chosen.offsetTop - (list.current.clientHeight - chosen.offsetHeight) / 2;
  }, []);

  return (
    <div className="w-16">
      <p aria-hidden className="border-b border-border bg-surface-2 py-1.5 text-center text-[12px] font-medium text-ink-2">
        {label}
      </p>
      <div ref={list} role="group" aria-label={label} className="relative h-52 space-y-0.5 overflow-y-auto overscroll-contain p-1">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.value === value}
            tabIndex={option.value === focusable ? 0 : -1}
            onClick={() => onSelect(option.value)}
            onKeyDown={onKeyDown}
            className={`block min-h-8 w-full rounded-[var(--radius-sm)] text-center text-[13px] tabular-nums focus-visible:-outline-offset-2 ${option.value === value ? "bg-blue font-semibold text-white" : "text-ink hover:bg-bg"}`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// Up and down move within a column, left and right between the columns.
function moveFocus(event, panel) {
  const { key, currentTarget: target } = event;
  const columns = [...panel.querySelectorAll('[role="group"]')];
  const column = target.closest('[role="group"]');
  const next = {
    ArrowUp: () => target.previousElementSibling,
    ArrowDown: () => target.nextElementSibling,
    ArrowLeft: () => columns[columns.indexOf(column) - 1]?.querySelector('[tabindex="0"]'),
    ArrowRight: () => columns[columns.indexOf(column) + 1]?.querySelector('[tabindex="0"]'),
  }[key];
  if (!next) return;
  event.preventDefault();
  next()?.focus();
}

// The panel of TimePickerField: hour, every minute, and AM or PM. Value: "HH:mm".
export function TimeColumns({ value, onChange, onClose, ref }) {
  // What was chosen before the hour is known. Without an hour there is no time yet.
  const [pending, setPending] = useState({});
  const parts = isClockTime(value) ? toParts(value) : pending;

  const select = (part) => {
    const next = { ...parts, ...part };
    if (next.hour === undefined) setPending(next);
    else onChange(toTime(next));
  };

  const closeOnEscape = (event) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    onClose();
  };
  const handleKeyDown = (event) => {
    closeOnEscape(event);
    moveFocus(event, ref.current);
  };

  return (
    <div ref={ref}>
      <div className="flex divide-x divide-border">
        <Column label="Hour" options={HOURS} value={parts.hour} onSelect={(hour) => select({ hour })} onKeyDown={handleKeyDown} />
        <Column label="Minute" options={MINUTES} value={parts.minute} onSelect={(minute) => select({ minute })} onKeyDown={handleKeyDown} />
        <Column label="AM/PM" options={HALVES} value={parts.half} onSelect={(half) => select({ half })} onKeyDown={handleKeyDown} />
      </div>
      <div className="border-t border-border p-2">
        <Button size="sm" variant="primary" className="w-full" onClick={onClose} onKeyDown={closeOnEscape}>
          Done
        </Button>
      </div>
    </div>
  );
}
