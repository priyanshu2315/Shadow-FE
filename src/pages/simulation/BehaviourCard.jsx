import { Button } from "../../components/buttons/Button.jsx";
import { FormError } from "../../components/forms/FormError.jsx";
import { FormField } from "../../components/forms/FormField.jsx";
import { SelectField } from "../../components/inputs/SelectField.jsx";
import { SwitchField } from "../../components/inputs/SwitchField.jsx";
import { Card } from "../../components/layout/Card.jsx";
import { SIMULATION_SETTINGS } from "../../constants/options.js";
import { useAppForm } from "../../hooks/useAppForm.js";
import { updateSimulation } from "../../redux/actions/simulationActions.js";
import { notify } from "../../utils/notify.js";
import { simulationSchema } from "../../validation/simulationSchema.js";

const SELECTS = [
  { name: "admission", label: "Joining a meeting" },
  { name: "loginState", label: "Bridge agent token" },
  { name: "linkState", label: "Meeting links" },
  { name: "summaryOutcome", label: "Creating a summary" },
];

// What the simulated Bridge does next. Calls that are already over do not change.
export function BehaviourCard({ settings }) {
  const { control, formState, reset, submit } = useAppForm({ schema: simulationSchema, defaultValues: settings });
  const onSubmit = submit(updateSimulation, {
    onSuccess: (simulation) => {
      reset(simulation.settings);
      notify.saved("Simulation settings");
    },
  });
  return (
    <Card title="Behaviour of Bridge" description="Applies to everything that happens from now on.">
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {SELECTS.map(({ name, label }) => (
          <FormField key={name} control={control} name={name} as={SelectField} label={label} options={SIMULATION_SETTINGS[name]} isSearchable={false} />
        ))}
        <div className="divide-y divide-border">
          <FormField control={control} name="mediaConfirmed" as={SwitchField} label="Bridge confirms muted media" hint="Off: the call fails before joining." />
          <FormField control={control} name="captionsAvailable" as={SwitchField} label="Captions available" hint="Off: no summary can be written." />
        </div>
        <FormError control={control} />
        <Button type="submit" variant="primary" loading={formState.isSubmitting} disabled={!formState.isDirty}>
          Save behaviour
        </Button>
      </form>
    </Card>
  );
}
