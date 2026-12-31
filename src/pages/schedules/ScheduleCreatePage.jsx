import { useState } from "react";
import { useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "../../components/buttons/Button.jsx";
import { Alert } from "../../components/feedback/Alert.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";
import { PageSkeleton } from "../../components/feedback/Skeleton.jsx";
import { FormError } from "../../components/forms/FormError.jsx";
import { BridgeNotice } from "../../components/layout/BridgeNotice.jsx";
import { Card } from "../../components/layout/Card.jsx";
import { PageHead } from "../../components/layout/PageHead.jsx";
import { serviceProblem } from "../../constants/bridge.js";
import { ROUTES } from "../../constants/routes.js";
import { useAppForm } from "../../hooks/useAppForm.js";
import { useAuth } from "../../hooks/useAuth.js";
import { useFetch } from "../../hooks/useFetch.js";
import { useLocalFetch } from "../../hooks/useLocalFetch.js";
import { useNow } from "../../hooks/useNow.js";
import { usePreview } from "../../hooks/usePreview.js";
import { fetchConnection } from "../../redux/actions/bridgeActions.js";
import { createSchedule, fetchDuplicate, previewSchedule } from "../../redux/actions/scheduleActions.js";
import { createId } from "../../utils/id.js";
import { clockTimeOf, localDateOf } from "../../utils/time.js";
import { problemsOf } from "../../validation/common.js";
import { createScheduleSchema } from "../../validation/scheduleSchema.js";
import { CreatePreview } from "./PreviewPanel.jsx";
import { MeetingSection, NameSection, OptionsSection, TimeSection } from "./ScheduleFields.jsx";
import { copiedSchedule, emptySchedule, onlyAvailable, toCreateBody, toPreviewBody } from "./scheduleForm.js";

function CreateForm({ initialValues, config, canCreate }) {
  const navigate = useNavigate();
  // One ID per opened form. Sending the form twice creates only one schedule.
  const [requestId] = useState(createId);
  const now = useNow();
  const [timezone, setTimezone] = useState(initialValues.timezone);
  const today = localDateOf(now, timezone);
  const context = { today, clock: clockTimeOf(now, timezone) };
  const form = useAppForm({ schema: createScheduleSchema, defaultValues: initialValues, mode: "onTouched", context });
  const { control, formState, submit } = form;
  const values = useWatch({ control });
  if (values.timezone !== timezone) setTimezone(values.timezone);
  // Not formState.isValid: an error of the server also sets that to false and would block a retry.
  const problems = problemsOf(createScheduleSchema, values, context);
  const previewBody = toPreviewBody(values);
  const preview = usePreview(previewSchedule, previewBody);

  const onSubmit = submit(createSchedule, {
    prepare: (valid) => toCreateBody(valid, requestId),
    onSuccess: (schedule) => navigate(ROUTES.SCHEDULE(schedule.id), { replace: true, state: { isNew: true } }),
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid items-start gap-5 lg:grid-cols-[1fr_22rem]">
      <div className="min-w-0 space-y-5">
        <MeetingSection form={form} linkExample={config.meetingLinkExamples[0]} />
        <TimeSection form={form} today={today} />
        <NameSection form={form} capabilities={config.capabilities} />
        <OptionsSection form={form} capabilities={config.capabilities} />
      </div>
      <div className="min-w-0 space-y-5 lg:sticky lg:top-[calc(var(--topbar-h)+1.5rem)]">
        <CreatePreview preview={preview} isReady={previewBody !== null} />
        <FormError control={control} />
        {problems.length > 0 && (
          <Alert kind="info" title="Complete these to create the scheduler">
            <ul id="missing-fields" className="list-disc pl-4">
              {problems.map(({ path, message }) => (
                <li key={path}>{message}</li>
              ))}
            </ul>
          </Alert>
        )}
        <div className="flex gap-2">
          <Button
            type="submit"
            variant="primary"
            loading={formState.isSubmitting}
            disabled={!canCreate || problems.length > 0}
            aria-describedby={problems.length > 0 ? "missing-fields" : undefined}
            className="flex-1"
          >
            Create Scheduler
          </Button>
          <Button to={ROUTES.SCHEDULES}>Cancel</Button>
        </div>
      </div>
    </form>
  );
}

export default function ScheduleCreatePage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const duplicateId = searchParams.get("duplicate");
  const { config, connection } = useSelector((state) => state.bridge);
  const reloadConnection = useFetch(fetchConnection);
  const duplicate = useLocalFetch(fetchDuplicate, duplicateId && { id: duplicateId });
  const [initialValues, setInitialValues] = useState(null);

  // Prepared once per form. Later reloads must not touch what the user has typed.
  const isReady = Boolean(config.data && connection.data && (!duplicateId || (duplicate.data && !duplicate.loading)));
  const formKey = duplicateId ?? "new";
  if (isReady && initialValues?.key !== formKey) {
    const values = { ...emptySchedule(user), ...(duplicateId && copiedSchedule(duplicate.data)) };
    setInitialValues({ key: formKey, values: onlyAvailable(values, config.data.capabilities) });
  }

  const error = config.error ?? (connection.data ? null : connection.error) ?? (duplicateId ? duplicate.error : null);
  const isConnected = connection.data?.status === "CONNECTED";

  const renderBody = () => {
    if (error) {
      return (
        <Card>
          <ErrorState error={error} onRetry={duplicate.error ? duplicate.reload : reloadConnection} backTo={ROUTES.SCHEDULES} backLabel="My Schedulers" />
        </Card>
      );
    }
    if (!isReady || initialValues?.key !== formKey) return <PageSkeleton />;
    return <CreateForm key={formKey} initialValues={initialValues.values} config={config.data} canCreate={isConnected && !serviceProblem(config.data)} />;
  };

  return (
    <>
      <PageHead
        title={duplicateId ? "Duplicate Scheduler" : "Create Scheduler"}
        description={
          duplicateId
            ? "The settings are copied. Choose a new date and paste the meeting link again."
            : "One call or a repeating series. Shadow joins at the start time. Its server must be running then."
        }
      />
      <div className="space-y-5">
        <BridgeNotice />
        {connection.data && !isConnected && (
          <Alert
            kind="warning"
            title="Connect Bridge first"
            action={
              <Button size="sm" to={ROUTES.BRIDGE}>
                {connection.data.status === "NOT_CONNECTED" ? "Connect Bridge" : "Reconnect Bridge"}
              </Button>
            }
          >
            A schedule can be created only with a working Bridge connection.
          </Alert>
        )}
        {renderBody()}
      </div>
    </>
  );
}
