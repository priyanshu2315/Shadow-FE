import { useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import { Button } from "../../components/buttons/Button.jsx";
import { Alert } from "../../components/feedback/Alert.jsx";
import { FormError } from "../../components/forms/FormError.jsx";
import { FormField } from "../../components/forms/FormField.jsx";
import { SwitchField } from "../../components/inputs/SwitchField.jsx";
import { TextField } from "../../components/inputs/TextField.jsx";
import { TimeField } from "../../components/inputs/TimeField.jsx";
import { Modal } from "../../components/modals/Modal.jsx";
import { useAppForm } from "../../hooks/useAppForm.js";
import { updateCall } from "../../redux/actions/callActions.js";
import { formatCallTime, formatDate } from "../../utils/format.js";
import { notify } from "../../utils/notify.js";
import { callSchema } from "../../validation/callSchema.js";
import { toCallChanges } from "./callForm.js";

// Changes one date only. All other dates stay as they are.
export function CallEditModal({ call, onClose }) {
  const config = useSelector((state) => state.bridge.config.data);
  const summary = config?.capabilities.summary;
  const { control, formState, submit } = useAppForm({
    schema: callSchema,
    defaultValues: {
      meetingUrl: "",
      startTime: call.startTime,
      endTime: call.endTime,
      summaryEnabled: call.summary.enabled,
    },
  });
  const hasChanges = Object.keys(toCallChanges(call, useWatch({ control }))).length > 0;

  const done = (saved) => {
    onClose();
    notify.success(saved.status === "SCHEDULED" ? "Saved. This call is scheduled." : "Call saved");
  };
  const save = submit(updateCall, {
    prepare: (values) => ({ id: call.id, changes: toCallChanges(call, values) }),
    onSuccess: done,
  });
  const removeLink = submit(updateCall, {
    prepare: () => ({ id: call.id, changes: { meetingUrl: null } }),
    onSuccess: done,
  });

  return (
    <Modal title={call.hasLink ? "Edit this call" : "Add a meeting link"} onClose={onClose}>
      <form onSubmit={save} noValidate className="space-y-4">
        <div className="rounded-[var(--radius)] bg-bg px-4 py-3">
          <p className="font-semibold">{call.meetingName}</p>
          <p className="text-ink-2">
            {formatDate(call.localDate)}, {formatCallTime(call)}
          </p>
        </div>
        {call.timeIssue === "NONEXISTENT" && (
          <Alert kind="warning" title="This time does not exist">
            The clock changes on this date and skips this time. Choose another time to keep the call.
          </Alert>
        )}
        <FormField
          control={control}
          name="meetingUrl"
          as={TextField}
          type="url"
          inputMode="url"
          autoComplete="off"
          autoFocus={!call.hasLink}
          required={!call.hasLink}
          label="Bridge meeting link for this date"
          placeholder={config?.meetingLinkExamples[0] ?? "https://"}
          hint={call.hasLink ? `Current link: ${call.maskedLink}. Leave empty to keep it.` : "Used for this date only."}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField control={control} name="startTime" as={TimeField} label="Start time" />
          <FormField control={control} name="endTime" as={TimeField} label="End time" />
        </div>
        <FormField
          control={control}
          name="summaryEnabled"
          as={SwitchField}
          label="Generate AI summary"
          hint={summary?.reason}
          disabled={!summary?.available && !call.summary.enabled}
        />
        <FormError control={control} />
        <div className="flex flex-wrap justify-end gap-2">
          {call.overrides.link && (
            <Button variant="ghost" className="mr-auto" disabled={formState.isSubmitting} onClick={removeLink}>
              Remove the link of this date
            </Button>
          )}
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" loading={formState.isSubmitting} disabled={!hasChanges}>
            Save this call
          </Button>
        </div>
      </form>
    </Modal>
  );
}
