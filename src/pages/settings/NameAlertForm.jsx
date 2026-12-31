import { useState } from "react";
import { Button } from "../../components/buttons/Button.jsx";
import { FormError } from "../../components/forms/FormError.jsx";
import { FormField } from "../../components/forms/FormField.jsx";
import { SwitchField } from "../../components/inputs/SwitchField.jsx";
import { TextField } from "../../components/inputs/TextField.jsx";
import { Card } from "../../components/layout/Card.jsx";
import { useAppForm } from "../../hooks/useAppForm.js";
import { updateMe } from "../../redux/actions/authActions.js";
import { askForDesktopAlerts, desktopAlertState } from "../../utils/desktopAlert.js";
import { notify } from "../../utils/notify.js";
import { nameAlertSchema, splitNames } from "../../validation/settingsSchema.js";

const DESKTOP_TEXTS = {
  granted: "Desktop alerts are on in this browser.",
  denied: "This browser blocks desktop alerts from Shadow. You can allow them in the site settings of the browser.",
  unsupported: "This browser cannot show desktop alerts here. Keep Shadow open to see the alert.",
};

function DesktopAlerts() {
  const [state, setState] = useState(desktopAlertState);
  if (state !== "default") return <p className="text-[13px] text-ink-2">{DESKTOP_TEXTS[state]}</p>;
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="min-w-0 flex-1 basis-48 text-[13px] text-ink-2">Get the alert also while you work in another window.</p>
      <Button size="sm" onClick={async () => setState(await askForDesktopAlerts())}>
        Allow desktop alerts
      </Button>
    </div>
  );
}

const toText = (names = []) => names.join(", ");

// `unavailableReason`: why this server cannot listen, or null.
export function NameAlertForm({ user, unavailableReason }) {
  const { control, formState, reset, submit } = useAppForm({
    schema: nameAlertSchema,
    defaultValues: { mentionNames: toText(user.mentionNames), mentionEmail: user.mentionEmail ?? true },
  });
  const onSubmit = submit(updateMe, {
    prepare: ({ mentionNames, mentionEmail }) => ({ mentionNames: splitNames(mentionNames), mentionEmail }),
    onSuccess: ({ mentionNames, mentionEmail }) => {
      reset({ mentionNames: toText(mentionNames), mentionEmail });
      notify.saved("Name alerts");
    },
  });
  return (
    <Card title="Name alerts" description="When somebody says your name, Shadow leaves the call without asking and emails you. It does this every time. Each schedule has its own time until Shadow joins again.">
      {unavailableReason ? (
        <p className="text-ink-2">{unavailableReason}</p>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <FormField
            control={control}
            name="mentionNames"
            as={TextField}
            label="Names to listen for"
            required={false}
            placeholder="Priyanshu, Preeyanshoo"
            hint="Up to 5, separated by commas. Add a second spelling, written as your name sounds in English, if Shadow misses it. Empty: Shadow does not listen."
          />
          <p className="text-[13px] text-ink-2">
            The sound is compared with these names on the Shadow server. The page of each call shows which name matched. Shadow can miss a name or
            react to a similar word. Changes apply from the next call.
          </p>
          <FormField control={control} name="mentionEmail" as={SwitchField} label="Email me at once" hint={`Sent to ${user.email}.`} />
          <DesktopAlerts />
          <FormError control={control} />
          <Button type="submit" variant="primary" loading={formState.isSubmitting} disabled={!formState.isDirty}>
            Save changes
          </Button>
        </form>
      )}
    </Card>
  );
}
