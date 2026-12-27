import { useDispatch, useSelector } from "react-redux";
import { Button } from "../../components/buttons/Button.jsx";
import { FormError } from "../../components/forms/FormError.jsx";
import { FormField } from "../../components/forms/FormField.jsx";
import { DatePickerField } from "../../components/inputs/DatePickerField.jsx";
import { TimeField } from "../../components/inputs/TimeField.jsx";
import { Card } from "../../components/layout/Card.jsx";
import { useAppForm } from "../../hooks/useAppForm.js";
import { useAuth } from "../../hooks/useAuth.js";
import { useNow } from "../../hooks/useNow.js";
import { advanceClock } from "../../redux/actions/simulationActions.js";
import { formatInstant } from "../../utils/format.js";
import { localDateOf, zonedInstant } from "../../utils/time.js";
import { clockSchema } from "../../validation/simulationSchema.js";

const STEPS = [
  { label: "+15 minutes", minutes: 15 },
  { label: "+1 hour", minutes: 60 },
  { label: "+1 day", minutes: 24 * 60 },
  { label: "+7 days", minutes: 7 * 24 * 60 },
];

export function ClockCard({ isBusy }) {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const now = useNow();
  const { nextCall, activeCalls } = useSelector((state) => state.dashboard.data) ?? { activeCalls: [] };
  const { control, formState, submit } = useAppForm({ schema: clockSchema, defaultValues: { date: "", time: "" } });

  const [activeCall] = activeCalls;
  const jumps = [
    activeCall && { label: `To the end of “${activeCall.meetingName}”`, to: activeCall.endAt },
    nextCall && { label: `To the start of “${nextCall.meetingName}”`, to: nextCall.startAt },
    nextCall && { label: `To the end of “${nextCall.meetingName}”`, to: nextCall.endAt },
  ].filter((jump) => jump && new Date(jump.to) > now);

  const onSubmit = submit(advanceClock, {
    prepare: ({ date, time }) => ({ to: zonedInstant(date, time, user.timezone).toISOString() }),
  });

  return (
    <Card title="Demo clock" description="Move time forward. Every call up to that time is played in the simulation.">
      <div className="space-y-5">
        <p className="font-mono text-lg font-semibold tabular-nums">{formatInstant(now, user.timezone)}</p>
        <div className="flex flex-wrap gap-2">
          {STEPS.map(({ label, minutes }) => (
            <Button key={minutes} disabled={isBusy} onClick={() => dispatch(advanceClock({ minutes }))}>
              {label}
            </Button>
          ))}
        </div>
        {jumps.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {jumps.map(({ label, to }) => (
              <Button key={label} disabled={isBusy} onClick={() => dispatch(advanceClock({ to }))}>
                {label}
              </Button>
            ))}
          </div>
        )}
        <form onSubmit={onSubmit} noValidate className="space-y-4 border-t border-border pt-5">
          <div className="grid grid-cols-2 gap-4">
            <FormField control={control} name="date" as={DatePickerField} label="Date" min={localDateOf(now, user.timezone)} />
            <FormField control={control} name="time" as={TimeField} label="Time" />
          </div>
          <p className="text-[13px] text-ink-2">In {user.timezone}, at most 31 days ahead.</p>
          <FormError control={control} />
          <Button type="submit" loading={formState.isSubmitting} disabled={isBusy}>
            Go to this time
          </Button>
        </form>
      </div>
    </Card>
  );
}
