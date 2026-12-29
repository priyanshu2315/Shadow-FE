import { useId } from "react";
import { FieldError } from "../../components/inputs/Field.jsx";
import { TimePickerField } from "../../components/inputs/TimePickerField.jsx";
import { CUSTOM_DURATION, DURATIONS } from "../../constants/options.js";
import { formatClock } from "../../utils/format.js";
import { isClockTime } from "../../utils/time.js";

// The end of a call: a fixed length after the start, or any time with "Custom".
export function EndTimeField({ label, startTime, duration, onDurationChange, value, error, ref, ...props }) {
  const id = useId();
  const isCustom = duration === CUSTOM_DURATION;

  const renderResult = () => {
    if (value) {
      return (
        <>
          <p className="text-ink-2">
            Ends at <strong className="text-ink">{formatClock(value)}</strong>
          </p>
          {error && <FieldError>{error}</FieldError>}
        </>
      );
    }
    if (isClockTime(startTime)) return <FieldError>The call must end on the same day. Choose an earlier start or a shorter time.</FieldError>;
    return <p className="text-[13px] text-ink-2">Choose a start time first. The end time is then set for you.</p>;
  };

  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 font-medium">{label}</legend>
      <div className="grid grid-cols-4 gap-1.5 sm:max-w-md">
        {DURATIONS.map((option, index) => {
          const isSelected = option.value === duration;
          return (
            <label
              key={option.value}
              className={`flex min-h-10 cursor-pointer items-center justify-center rounded-[var(--radius)] border text-[13px] font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue ${isSelected ? "border-blue bg-blue text-white" : "border-border-2 bg-surface text-ink-2 hover:bg-bg"}`}
            >
              <input
                ref={index === 0 && !isCustom ? ref : undefined}
                type="radio"
                name={`${id}-duration`}
                checked={isSelected}
                onChange={() => onDurationChange(option.value)}
                className="sr-only"
              />
              {option.label}
            </label>
          );
        })}
      </div>
      <div className="mt-3" aria-live="polite">
        {isCustom ? (
          <div className="sm:max-w-60">
            <TimePickerField {...props} ref={ref} label="Custom end time" value={value} error={error} hint="Choose it or type it, for example 11:20 AM." />
          </div>
        ) : (
          renderResult()
        )}
      </div>
    </fieldset>
  );
}
