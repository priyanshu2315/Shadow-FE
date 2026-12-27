import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const DELAY_MS = 300;

// Filter only. `value` comes from the address; typing changes the address after a short pause.
export function SearchInput({ label, placeholder, value, onSearch }) {
  const [text, setText] = useState(value);
  const [previous, setPrevious] = useState(value);
  const [sent, setSent] = useState(value);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  // Follow the address only when somebody else changed it, for example "Reset". The echo of the
  // own search must not overwrite what was typed since.
  if (value !== previous) {
    setPrevious(value);
    if (value !== sent) {
      setSent(value);
      setText(value);
    }
  }

  const change = (event) => {
    const next = event.target.value;
    setText(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setSent(next.trim());
      onSearch(next.trim());
    }, DELAY_MS);
  };

  return (
    <div className="relative">
      <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" aria-hidden />
      <input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        maxLength={120}
        value={text}
        onChange={change}
        className="control pl-9"
      />
    </div>
  );
}
