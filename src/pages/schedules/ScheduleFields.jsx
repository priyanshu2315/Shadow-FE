import { Zap } from "lucide-react";
import { useMemo, useState } from "react";
import { useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Button } from "../../components/buttons/Button.jsx";
import { FormField } from "../../components/forms/FormField.jsx";
import { ChipsField } from "../../components/inputs/ChipsField.jsx";
import { DatePickerField } from "../../components/inputs/DatePickerField.jsx";
import { DurationField } from "../../components/inputs/DurationField.jsx";
import { SelectField } from "../../components/inputs/SelectField.jsx";
import { SwitchField } from "../../components/inputs/SwitchField.jsx";
import { TextField } from "../../components/inputs/TextField.jsx";
import { TimePickerField } from "../../components/inputs/TimePickerField.jsx";
import { WeekdayField } from "../../components/inputs/WeekdayField.jsx";
import { Card } from "../../components/layout/Card.jsx";
import { CUSTOM_DURATION, DURATIONS, LINK_MODES, SCHEDULE_TYPES, timezoneOptions } from "../../constants/options.js";
import { ROUTES } from "../../constants/routes.js";
import { rejoinProblem } from "../../utils/rejoin.js";
import { addMinutes, isClockTime } from "../../utils/time.js";
import { GallerySelectField } from "../galleries/GallerySelectField.jsx";
import { durationOf, rightNow } from "./scheduleForm.js";

// The sections of the schedule form. Create and edit use the same ones; `schedule` is set only
// while editing. All inputs fit on the screen of a laptop, so hints are short.

const COLUMNS = "grid items-start gap-x-4 gap-y-3 md:grid-cols-[1fr_1fr_1.25fr]";

// The inputs beside the options, and below them the preview and the buttons.
export function ScheduleLayout({ inputs, options, preview, actions, ...props }) {
  return (
    <form {...props} noValidate className="grid items-start gap-4 xl:grid-cols-[1fr_20rem]">
      <div className="min-w-0 space-y-4">{inputs}</div>
      <div className="min-w-0">{options}</div>
      <div className="min-w-0">{preview}</div>
      <div className="min-w-0 space-y-4">{actions}</div>
    </form>
  );
}

export function MeetingSection({ form, schedule, linkExample }) {
  const { control } = form;
  const type = useWatch({ control, name: "type" });
  const linkMode = useWatch({ control, name: "linkMode" });
  const isRecurring = type === "RECURRING";
  const isLinkPerCall = isRecurring && linkMode === "NEW_LINK_EACH_CALL";
  const hasOwnLinks = isLinkPerCall && schedule?.linkMode === "NEW_LINK_EACH_CALL";
  const keepsLink = schedule && schedule.linkMode === "SAME_LINK";

  return (
    <Card dense title="Meeting">
      <div className={isRecurring ? COLUMNS : "grid items-start gap-4 md:grid-cols-2"}>
        <FormField control={control} name="meetingName" as={TextField} label="Meeting name" placeholder="Daily standup" maxLength={120} autoComplete="off" />
        {!hasOwnLinks && (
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
            hint={keepsLink ? `Current link: ${schedule.maskedLink}. Leave empty to keep it.` : undefined}
          />
        )}
        {isRecurring && <FormField control={control} name="linkMode" as={SelectField} label="Link of later dates" options={LINK_MODES} />}
      </div>
      {isLinkPerCall && (
        <p className="mt-3 text-[13px] text-ink-2">
          {hasOwnLinks
            ? "Every date of this series has its own link. Add the links on the schedule page."
            : "This link is for the first date only. Add a link to every later date. We remind you 24 hours before, and a call without a link is skipped."}
        </p>
      )}
    </Card>
  );
}

const RejoinField = (props) => <DurationField {...props} error={rejoinProblem(props.value)} />;

function EndTimeField({ startTime, duration, error, ...props }) {
  const isNextDay = !props.value && duration !== CUSTOM_DURATION && isClockTime(startTime);
  return <TimePickerField {...props} error={isNextDay ? "The call must end on the same day." : error} />;
}

// What happens when somebody says the name of the user, and which names count.
function NameNote({ capability }) {
  const names = useSelector((state) => state.auth.user.mentionNames ?? []);
  if (!capability.available) return `Shadow cannot react to your name: ${capability.reason}`;
  return (
    <>
      <strong className="font-medium text-ink">When somebody says your name,</strong> Shadow leaves, emails you and joins again after this time, until the
      call ends.{" "}
      {names.length > 0 ? `It listens for: ${names.join(", ")}. ` : "It does not listen yet, because you have not added a name. "}
      <Link to={ROUTES.SETTINGS} className="link">
        {names.length > 0 ? "Change the names" : "Add your name in Settings"}
      </Link>
    </>
  );
}

export function TimeSection({ form, schedule, today, capabilities }) {
  const { control, getValues, setValue, trigger, setFocus } = form;
  const type = useWatch({ control, name: "type" });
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
    if (length === CUSTOM_DURATION) setFocus("endTime");
  };
  const startRightNow = () => {
    const times = rightNow(Date.now(), getValues("timezone"));
    setDuration(CUSTOM_DURATION);
    for (const [name, value] of Object.entries(times)) setValue(name, value, { shouldDirty: true });
    trigger(Object.keys(times));
  };

  return (
    <Card
      dense
      title="Date and time"
      action={
        !schedule && (
          <div className="flex flex-wrap items-center gap-3">
            <FormField control={control} name="type" as={ChipsField} label="Schedule type" hideLabel size="sm" options={SCHEDULE_TYPES} onValueChange={() => recheck("startTime")} />
            <Button size="sm" icon={Zap} onClick={startRightNow} title="Today, starts in 2 minutes and ends 2 minutes later">
              Right now
            </Button>
          </div>
        )
      }
    >
      <div className={COLUMNS}>
        {/* The start of a saved series is fixed. */}
        {!(schedule && isRecurring) && (
          <FormField
            control={control}
            name="startDate"
            as={DatePickerField}
            label={isRecurring ? "Start date" : "Meeting date"}
            min={today}
            onValueChange={() => recheck("startTime", "untilDate")}
          />
        )}
        <FormField control={control} name="startTime" as={TimePickerField} label="Start time" onValueChange={(start) => updateEnd(start, duration)} />
        {capabilities.nameMentions.available && (
          <FormField control={control} name="rejoinAfter" as={RejoinField} label="Join again after" />
        )}
        {/* Together, so the three fields share one row whatever is above them. */}
        <div className={`${COLUMNS} md:col-span-3`}>
          <FormField control={control} name="timezone" as={SelectField} label="Timezone" options={timezones} />
          <FormField
            control={control}
            name="endTime"
            as={EndTimeField}
            label="End time"
            startTime={startTime}
            duration={duration}
            onValueChange={(end) => setDuration(end ? durationOf(getValues()) : CUSTOM_DURATION)}
          />
          <ChipsField label="Length" name="duration" options={DURATIONS} value={duration} onChange={changeDuration} />
        </div>
        {isRecurring && (
          <div className={`${COLUMNS} md:col-span-3`}>
            <div className="min-w-0 md:col-span-2">
              <FormField control={control} name="weekdays" as={WeekdayField} label="Repeat on" />
            </div>
            <FormField
              control={control}
              name="untilDate"
              as={DatePickerField}
              label="Last date"
              required={false}
              min={startDate || today}
              placeholderText="No end date"
              onValueChange={(date) => setValue("repeatEnds", date ? "ON_DATE" : "NEVER", { shouldDirty: true })}
            />
          </div>
        )}
      </div>
      <p className="mt-3 border-t border-border pt-2.5 text-[13px] text-ink-2">
        <NameNote capability={capabilities.nameMentions} />
      </p>
    </Card>
  );
}

export function OptionsSection({ form, schedule, capabilities }) {
  const { control } = form;
  const media = (name) => ({ disabled: !capabilities[name].available, hint: capabilities[name].reason ?? "Off by default." });
  // The server has no real camera. Where it can play photos, the choice of a gallery replaces the switch.
  const playsPhotos = capabilities.photoAvatar?.available || Boolean(schedule?.photoGalleryId);
  return (
    <Card dense title="Media, summary and alerts">
      <div className="-my-2.5 divide-y divide-border">
        {/* The API cannot change these two later. */}
        {!schedule && (
          <>
            <FormField control={control} name="microphone" as={SwitchField} label="Microphone" dense {...media("microphone")} />
            {!playsPhotos && <FormField control={control} name="camera" as={SwitchField} label="Camera" dense {...media("camera")} />}
          </>
        )}
        {playsPhotos && <FormField control={control} name="photoGalleryId" as={GallerySelectField} />}
        <FormField
          control={control}
          name="summaryEnabled"
          as={SwitchField}
          dense
          label="Generate AI summary"
          // Can still be switched off when it is no longer available.
          disabled={!capabilities.summary.available && !schedule?.summaryEnabled}
          hint={capabilities.summary.reason ?? "The text of the call, never the sound, goes to an AI service (Groq)."}
        />
        <FormField control={control} name="notifyOnCompletion" as={SwitchField} dense label="Tell me when a call is completed" hint="In Shadow and by email." />
        <FormField
          control={control}
          name="notifyOnFailure"
          as={SwitchField}
          dense
          label="Tell me when a call fails"
          hint="In Shadow and by email. Connection problems are always reported."
        />
      </div>
    </Card>
  );
}
