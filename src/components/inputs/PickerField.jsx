import { useRef, useState } from "react";
import DatePicker from "react-datepicker";
import { Field } from "./Field.jsx";

// The input of the picker. Typed text is read by PickerField, not by the parser of react-datepicker:
// that one turns "1030" into the year 1030. Its onChange is therefore left out.
function PickerInput({ icon: Icon, isOpen, onOpenKey, onType, onLeave, onChange: _onChange, onBlur, onClick, onKeyDown, className, ...props }) {
  return (
    <span className="relative block">
      <input
        {...props}
        className={`${className} pr-10`}
        onChange={(event) => onType(event.target.value)}
        onBlur={(event) => {
          onLeave();
          onBlur(event);
        }}
        onClick={onClick}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" && !isOpen()) {
            event.preventDefault();
            onClick();
            return;
          }
          if (isOpen() && onOpenKey?.(event)) return;
          onKeyDown(event);
        }}
      />
      <Icon size={16} aria-hidden className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted" />
    </span>
  );
}

// react-datepicker with an input to type in. Used by DatePickerField and TimePickerField.
// `format` turns the value into text, `parse` turns typed text into a value or null. `toDate` and
// `fromDate` translate for the calendar. Text that cannot be read becomes the value as it is, so
// the schema can refuse it. `panel` replaces the calendar: it receives value, onChange, onClose and ref.
export function PickerField({ label, hint, error, required = true, value, onChange, onBlur, ref, icon, format, parse, toDate, fromDate, panel: Panel, ...props }) {
  const picker = useRef(null);
  const panelElement = useRef(null);
  // The text while the user is typing. Otherwise the formatted value is shown.
  const [draft, setDraft] = useState(null);

  const type = (text) => {
    setDraft(text);
    onChange(parse(text) ?? text.trim());
    picker.current?.setOpen(false, true);
  };

  const close = () => {
    picker.current?.setOpen(false, true);
    picker.current?.setFocus();
  };
  // With an own panel the arrow keys lead into it, and Enter only closes it.
  const handleOpenKey = (event) => {
    if (!["ArrowDown", "ArrowUp", "Enter"].includes(event.key)) return false;
    event.preventDefault();
    if (event.key === "Enter") close();
    else panelElement.current?.querySelector('[tabindex="0"]')?.focus();
    return true;
  };

  return (
    <Field label={label} hint={hint} error={error} required={required}>
      {(attributes) => (
        <DatePicker
          {...attributes}
          {...props}
          ref={(instance) => {
            picker.current = instance;
            ref?.(instance && { focus: () => instance.setFocus() });
          }}
          selected={toDate(value)}
          value={draft ?? format(value)}
          onChange={(date) => {
            setDraft(null);
            onChange(date ? fromDate(date) : "");
          }}
          onBlur={onBlur}
          // The picker reports no blur while it is open.
          onCalendarClose={() => draft === null && onBlur?.()}
          customInput={
            <PickerInput
              icon={icon}
              isOpen={() => picker.current?.isCalendarOpen()}
              onOpenKey={Panel && handleOpenKey}
              onType={type}
              onLeave={() => setDraft(null)}
              className="control"
            />
          }
          preventOpenOnFocus
          autoComplete="off"
          showPopperArrow={false}
          popperPlacement="bottom-start"
        >
          {Panel && <Panel ref={panelElement} value={value} onChange={onChange} onClose={close} />}
        </DatePicker>
      )}
    </Field>
  );
}
