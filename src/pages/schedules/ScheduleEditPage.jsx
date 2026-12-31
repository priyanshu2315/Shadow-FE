import { useEffect, useMemo, useState } from "react";
import { useWatch } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Button } from "../../components/buttons/Button.jsx";
import { Alert } from "../../components/feedback/Alert.jsx";
import { EmptyState } from "../../components/feedback/EmptyState.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";
import { PageSkeleton } from "../../components/feedback/Skeleton.jsx";
import { FormError } from "../../components/forms/FormError.jsx";
import { SelectField } from "../../components/inputs/SelectField.jsx";
import { Card } from "../../components/layout/Card.jsx";
import { PageHead } from "../../components/layout/PageHead.jsx";
import { ROUTES } from "../../constants/routes.js";
import { useAppForm } from "../../hooks/useAppForm.js";
import { useFetch } from "../../hooks/useFetch.js";
import { useLocalFetch } from "../../hooks/useLocalFetch.js";
import { useNow } from "../../hooks/useNow.js";
import { usePreview } from "../../hooks/usePreview.js";
import { fetchUpcomingDates } from "../../redux/actions/callActions.js";
import { fetchSchedule, previewScheduleChanges, updateSchedule } from "../../redux/actions/scheduleActions.js";
import { clearCurrentSchedule } from "../../redux/slices/scheduleSlice.js";
import { formatCallTime, formatDate } from "../../utils/format.js";
import { notify } from "../../utils/notify.js";
import { localDateOf } from "../../utils/time.js";
import { editScheduleSchema } from "../../validation/scheduleSchema.js";
import { ChangePreview } from "./PreviewPanel.jsx";
import { MeetingSection, NameSection, OptionsSection, TimeSection } from "./ScheduleFields.jsx";
import { toChangePreviewBody, toFormValues } from "./scheduleForm.js";

const ALL_FUTURE = { value: "", label: "All future calls" };

// "Edit this and future calls": the user chooses the first date that changes.
function FirstChangedCall({ scheduleId, value, onChange }) {
  const { data, loading } = useLocalFetch(fetchUpcomingDates, { scheduleId });
  const options = useMemo(
    () => [
      ALL_FUTURE,
      ...(data?.array ?? []).map((call) => ({
        value: call.id,
        label: `From ${formatDate(call.localDate)}, ${formatCallTime(call)}`,
      })),
    ],
    [data],
  );
  return (
    <Card title="Which calls change?">
      <SelectField
        label="Apply the changes to"
        options={options}
        value={value}
        onChange={onChange}
        isLoading={loading}
        hint="Past and running calls never change. Alerts always apply to the whole schedule. To change a single date, use “Edit” next to that date."
      />
    </Card>
  );
}

function EditForm({ schedule, config }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [fromCallId, setFromCallId] = useState(searchParams.get("from") ?? "");
  const [overridePolicy, setOverridePolicy] = useState(null);
  const [policyError, setPolicyError] = useState(null);

  const schema = useMemo(() => editScheduleSchema(schedule), [schedule]);
  const form = useAppForm({ schema, defaultValues: toFormValues(schedule) });
  const { control, formState, submit } = form;
  const values = useWatch({ control });
  const today = localDateOf(useNow(), values.timezone);
  const isSeries = schedule.type === "RECURRING";

  const body = toChangePreviewBody(schedule, values, { fromCallId: isSeries ? fromCallId : "", overridePolicy });
  const preview = usePreview(previewScheduleChanges, body && { id: schedule.id, body });
  const needsPolicy = preview.data?.overriddenCalls.length > 0 && !overridePolicy;

  const save = submit(updateSchedule, {
    prepare: () => ({ id: schedule.id, body }),
    onSuccess: () => {
      notify.saved("Changes");
      navigate(ROUTES.SCHEDULE(schedule.id), { replace: true });
    },
    onError: (error) => {
      if (error.code === "OVERRIDES_EXIST") preview.reload();
    },
  });

  const onSubmit = (event) => {
    if (!needsPolicy) return save(event);
    event.preventDefault();
    setPolicyError("Choose what happens to these dates.");
  };

  return (
    <form onSubmit={onSubmit} noValidate className="grid items-start gap-5 lg:grid-cols-[1fr_22rem]">
      <div className="min-w-0 space-y-5">
        {isSeries && <FirstChangedCall scheduleId={schedule.id} value={fromCallId} onChange={setFromCallId} />}
        <MeetingSection form={form} schedule={schedule} linkExample={config.meetingLinkExamples[0]} />
        <TimeSection form={form} schedule={schedule} today={today} />
        <NameSection form={form} capabilities={config.capabilities} />
        <OptionsSection form={form} schedule={schedule} capabilities={config.capabilities} />
      </div>
      <div className="min-w-0 space-y-5 lg:sticky lg:top-[calc(var(--topbar-h)+1.5rem)]">
        <ChangePreview
          preview={preview}
          isReady={body !== null}
          policy={overridePolicy}
          policyError={policyError}
          onPolicyChange={(policy) => {
            setOverridePolicy(policy);
            setPolicyError(null);
          }}
        />
        <FormError control={control} />
        <div className="flex gap-2">
          <Button type="submit" variant="primary" loading={formState.isSubmitting} disabled={body === null} className="flex-1">
            Save changes
          </Button>
          <Button to={ROUTES.SCHEDULE(schedule.id)}>Cancel</Button>
        </div>
      </div>
    </form>
  );
}

function ScheduleEdit({ id }) {
  const dispatch = useDispatch();
  const config = useSelector((state) => state.bridge.config);
  const { data, error } = useSelector((state) => state.schedules.current);
  const reload = useFetch(fetchSchedule, { id });
  const [opened, setOpened] = useState(null);
  useEffect(
    () => () => {
      dispatch(clearCurrentSchedule());
    },
    [dispatch],
  );
  // The form keeps the version it was opened with. A live update must not overwrite the input.
  if (data && !opened) setOpened(data);

  const loadError = opened ? null : (error ?? config.error);
  if (loadError) {
    return (
      <Card>
        <ErrorState error={loadError} onRetry={reload} backTo={ROUTES.SCHEDULES} backLabel="My Schedulers" />
      </Card>
    );
  }
  if (!opened || !config.data) return <PageSkeleton />;
  if (!opened.allowedActions.includes("EDIT")) {
    return (
      <Card>
        <EmptyState
          title="This schedule is closed"
          action={
            <Button variant="primary" to={ROUTES.SCHEDULE_DUPLICATE(id)}>
              Duplicate it
            </Button>
          }
        >
          A finished or deleted schedule cannot be changed. Duplicate it to plan new calls.
        </EmptyState>
      </Card>
    );
  }
  return (
    <>
      <PageHead title={`Edit ${opened.meetingName}`} description={opened.description} />
      {data?.activeCallId && (
        <div className="mb-5">
          <Alert kind="info">A call is running now. Your changes apply to later calls only.</Alert>
        </div>
      )}
      <EditForm schedule={opened} config={config.data} />
    </>
  );
}

export default function ScheduleEditPage() {
  const { id } = useParams();
  return <ScheduleEdit key={id} id={id} />;
}
