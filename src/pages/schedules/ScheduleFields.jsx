import { Zap } from "lucide-react";
import { useMemo, useState } from "react";
import { useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Button } from "../../components/buttons/Button.jsx";
import { FormField } from "../../components/forms/FormField.jsx";
import { DatePickerField } from "../../components/inputs/DatePickerField.jsx";
import { DurationField } from "../../components/inputs/DurationField.jsx";
import { RadioField } from "../../components/inputs/RadioField.jsx";
import { SelectField } from "../../components/inputs/SelectField.jsx";
import { SwitchField } from "../../components/inputs/SwitchField.jsx";
import { TextField } from "../../components/inputs/TextField.jsx";
import { TimePickerField } from "../../components/inputs/TimePickerField.jsx";
import { WeekdayField } from "../../components/inputs/WeekdayField.jsx";
import { Card } from "../../components/layout/Card.jsx";
import { CUSTOM_DURATION, LINK_MODES, REPEAT_ENDS, SCHEDULE_TYPES, timezoneOptions } from "../../constants/options.js";
import { ROUTES } from "../../constants/routes.js";
import { rejoinProblem } from "../../utils/rejoin.js";
import { addMinutes, isClockTime } from "../../utils/time.js";
import { EndTimeField } from "./EndTimeField.jsx";
import { durationOf, rightNow } from "./scheduleForm.js";

// The sections of the schedule form. Create and edit use the same ones; `schedule` is set only
// while editing.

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
  const { control, getValues, setValue, trigger } = form;
  const type = useWatch({ control, name: "type" });
  const repeatEnds = useWatch({ control, name: "repeatEnds" });
  const startDate = useWatch({ control, name: "startDate" });
  const startTime = useWatch({ control, name: "startTime" });
  const [duration, setDuration] = useState(() => durationOf(getValues()));
  const isRecurring = type === "RECURRING";
  const savedTimezone = getValues("timezone");
  const timezones = useMemo(() => timezoneOptions(savedTimezone), [savedTimezone]);

  // Checks fields again that depend on the one that has just changed. Empty ones get no error yet.
  const recheck = (...names) => {
    const filled = names.filter((name) => getValues(name));
    if (filled.length > 0) trigger(filled);
  };
  // "Custom" keeps the end time. The other lengths move it together with the start time.
  const updateEnd = (start, length) => {
    if (length === CUSTOM_DURATION) return recheck("endTime");
    const end = isClockTime(start) ? addMinutes(start, length) : null;
    setValue("endTime", end ?? "", { shouldDirty: true, shouldValidate: Boolean(end) });
  };
  const changeDuration = (length) => {
    setDuration(length);
    updateEnd(getValues("startTime"), length);
  };
  const startRightNow = () => {
    const times = rightNow(Date.now(), getValues("timezone"));
    setDuration(CUSTOM_DURATION);
    for (const [name, value] of Object.entries(times)) setValue(name, value, { shouldDirty: true });
    trigger(Object.keys(times));
  };

  return (
    <Card title="Date and time">
      <div className="space-y-5">
        {!schedule && <FormField control={control} name="type" as={RadioField} label="Schedule type" options={SCHEDULE_TYPES} onValueChange={() => recheck("startTime")} />}
        {!schedule && (
          <div className="flex flex-wrap items-center gap-3">
            <Button size="sm" icon={Zap} onClick={startRightNow}>
              Right now
            </Button>
            <p className="text-[13px] text-ink-2">Today, starts in 2 minutes and ends 2 minutes later.</p>
          </div>
        )}
        {/* The start of a saved series is fixed. */}
        {!(schedule && isRecurring) && (
          <div className="sm:max-w-60">
            <FormField
              control={control}
              name="startDate"
              as={DatePickerField}
              label={isRecurring ? "Start date" : "Meeting date"}
              min={today}
              onValueChange={() => recheck("startTime", "untilDate")}
              hint={isRecurring ? "The first call is on the first chosen weekday from this date." : undefined}
            />
          </div>
        )}
        {isRecurring && <FormField control={control} name="weekdays" as={WeekdayField} label="Repeat on" />}
        <div className="sm:max-w-60">
          <FormField
            control={control}
            name="startTime"
            as={TimePickerField}
            label="Start time"
            onValueChange={(start) => updateEnd(start, duration)}
            hint="Choose it or type it, for example 12:07 PM."
          />
        </div>
        <FormField
          control={control}
          name="endTime"
          as={EndTimeField}
          label="End time"
          startTime={startTime}
          duration={duration}
          onDurationChange={changeDuration}
        />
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

const RejoinField = (props) => <DurationField {...props} error={rejoinProblem(props.value)} />;

export function NameSection({ form, capabilities }) {
  const names = useSelector((state) => state.auth.user.mentionNames ?? []);
  const { available, reason } = capabilities.nameMentions;
  return (
    <Card title="When somebody says your name" description="Shadow leaves the call, emails you and joins again later. It does this every time.">
      {available ? (
        <div className="space-y-4">
          <FormField
            control={form.control}
            name="rejoinAfter"
            as={RejoinField}
            label="Join again after"
            hint="Leave both empty for 2 minutes. If the call ends first, Shadow does not join again."
          />
          <p className="text-[13px] text-ink-2">
            {names.length > 0 ? `Shadow listens for: ${names.join(", ")}. ` : "Shadow does not listen yet, because you have not added a name. "}
            <Link to={ROUTES.SETTINGS} className="link">
              {names.length > 0 ? "Change the names" : "Add your name in Settings"}
            </Link>
          </p>
        </div>
      ) : (
        <p className="text-ink-2">{reason}</p>
      )}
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
            "After each call, its text is sent to an AI service (Groq), which writes a short summary. Only you can see it. No sound is sent or saved."
          }
        />
        <FormField control={control} name="notifyOnCompletion" as={SwitchField} label="Tell me when a call is completed" hint="In Shadow and by email." />
        <FormField
          control={control}
          name="notifyOnFailure"
          as={SwitchField}
          label="Tell me when a call fails"
          hint="In Shadow and by email. Missing links and Bridge connection problems are always reported."
        />
      </div>
    </Card>
  );
}
