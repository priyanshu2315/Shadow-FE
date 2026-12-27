import { useMemo } from "react";
import { useWatch } from "react-hook-form";
import { FormField } from "../../components/forms/FormField.jsx";
import { DatePickerField } from "../../components/inputs/DatePickerField.jsx";
import { RadioField } from "../../components/inputs/RadioField.jsx";
import { SelectField } from "../../components/inputs/SelectField.jsx";
import { SwitchField } from "../../components/inputs/SwitchField.jsx";
import { TextField } from "../../components/inputs/TextField.jsx";
import { TimeField } from "../../components/inputs/TimeField.jsx";
import { WeekdayField } from "../../components/inputs/WeekdayField.jsx";
import { Card } from "../../components/layout/Card.jsx";
import { LINK_MODES, REPEAT_ENDS, SCHEDULE_TYPES, timezoneOptions } from "../../constants/options.js";
import { addMinutes } from "../../utils/time.js";

// The sections of the schedule form. Create and edit use the same ones; `schedule` is set only
// while editing.

const SUGGESTED_MINUTES = 30;

export function MeetingSection({ form, schedule, linkExample }) {
  const { control } = form;
  const linkMode = useWatch({ control, name: "linkMode" });
  const linkPerCall = schedule?.linkMode === "NEW_LINK_EACH_CALL" && linkMode === "NEW_LINK_EACH_CALL";
  const keepsLink = schedule && schedule.linkMode === "SAME_LINK";

  return (
    <Card title="Meeting">
      <div className="space-y-4">
        <FormField control={control} name="meetingName" as={TextField} label="Meeting name" placeholder="Daily standup" maxLength={120} autoComplete="off" />
        {linkPerCall ? (
          <p className="text-ink-2">Every date of this series has its own link. Add the links on the schedule page.</p>
        ) : (
          <FormField
            control={control}
            name="meetingUrl"
            as={TextField}
            type="url"
            inputMode="url"
            autoComplete="off"
            label="Bridge meeting link"
            placeholder={linkExample ?? "https://"}
            required={!keepsLink}
            hint={keepsLink ? `Current link: ${schedule.maskedLink}. Leave empty to keep it.` : "Paste the link from your Bridge invitation."}
          />
        )}
      </div>
    </Card>
  );
}

export function TimeSection({ form, schedule, today }) {
  const { control, getValues, setValue } = form;
  const type = useWatch({ control, name: "type" });
  const repeatEnds = useWatch({ control, name: "repeatEnds" });
  const startDate = useWatch({ control, name: "startDate" });
  const isRecurring = type === "RECURRING";
  const savedTimezone = getValues("timezone");
  const timezones = useMemo(() => timezoneOptions(savedTimezone), [savedTimezone]);

  const suggestEnd = (startTime) => {
    if (!startTime || getValues("endTime")) return;
    setValue("endTime", addMinutes(startTime, SUGGESTED_MINUTES) ?? "", { shouldDirty: true });
  };

  return (
    <Card title="Date and time">
      <div className="space-y-5">
        {!schedule && <FormField control={control} name="type" as={RadioField} label="Schedule type" options={SCHEDULE_TYPES} />}
        {/* The start of a saved series is fixed. */}
        {!(schedule && isRecurring) && (
          <div className="sm:max-w-60">
            <FormField
              control={control}
              name="startDate"
              as={DatePickerField}
              label={isRecurring ? "Start date" : "Meeting date"}
              min={today}
              hint={isRecurring ? "The first call is on the first chosen weekday from this date." : undefined}
            />
          </div>
        )}
        {isRecurring && <FormField control={control} name="weekdays" as={WeekdayField} label="Repeat on" />}
        <div className="grid grid-cols-2 gap-4 sm:max-w-md">
          <FormField control={control} name="startTime" as={TimeField} label="Start time" onValueChange={suggestEnd} />
          <FormField control={control} name="endTime" as={TimeField} label="End time" />
        </div>
        <FormField
          control={control}
          name="timezone"
          as={SelectField}
          label="Timezone"
          options={timezones}
          hint="The call keeps this local time, also when the clocks change."
        />
        {isRecurring && (
          <>
            <FormField control={control} name="repeatEnds" as={RadioField} label="Repeat until" options={REPEAT_ENDS} />
            {repeatEnds === "ON_DATE" && (
              <div className="sm:max-w-60">
                <FormField control={control} name="untilDate" as={DatePickerField} label="Last date" min={startDate || today} hint="Calls on this date are included." />
              </div>
            )}
            <FormField control={control} name="linkMode" as={RadioField} label="Meeting link of later dates" options={LINK_MODES} />
          </>
        )}
      </div>
    </Card>
  );
}

export function OptionsSection({ form, schedule, capabilities }) {
  const { control } = form;
  const media = (name) => ({ disabled: !capabilities[name].available, hint: capabilities[name].reason ?? "Off by default." });
  return (
    <Card title="Media, summary and alerts">
      <div className="-my-3 divide-y divide-border">
        {/* The API cannot change these two later. */}
        {!schedule && (
          <>
            <FormField control={control} name="microphone" as={SwitchField} label="Microphone" {...media("microphone")} />
            <FormField control={control} name="camera" as={SwitchField} label="Camera" {...media("camera")} />
          </>
        )}
        <FormField
          control={control}
          name="summaryEnabled"
          as={SwitchField}
          label="Generate AI summary"
          // Can still be switched off when it is no longer available.
          disabled={!capabilities.summary.available && !schedule?.summaryEnabled}
          hint={
            capabilities.summary.reason ??
            "After each call, its permitted captions are turned into a short summary. Only you can see it. No audio is recorded."
          }
        />
        <FormField control={control} name="notifyOnCompletion" as={SwitchField} label="Tell me when a call is completed" />
        <FormField
          control={control}
          name="notifyOnFailure"
          as={SwitchField}
          label="Tell me when a call fails"
          hint="Missing links and Bridge connection problems are always reported."
        />
      </div>
    </Card>
  );
}
