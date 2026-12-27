import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { StatusBadge } from "../../components/badges/Badge.jsx";
import { Button } from "../../components/buttons/Button.jsx";
import { Alert } from "../../components/feedback/Alert.jsx";
import { EmptyState } from "../../components/feedback/EmptyState.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";
import { PageSkeleton } from "../../components/feedback/Skeleton.jsx";
import { Card } from "../../components/layout/Card.jsx";
import { PageHead } from "../../components/layout/PageHead.jsx";
import { ConfirmModal } from "../../components/modals/ConfirmModal.jsx";
import { CALL_STATUS } from "../../constants/badges.js";
import { ROUTES } from "../../constants/routes.js";
import { useFetch } from "../../hooks/useFetch.js";
import { useModal } from "../../hooks/useModal.js";
import { fetchBridgeConfig } from "../../redux/actions/bridgeActions.js";
import { fetchDashboard } from "../../redux/actions/dashboardActions.js";
import { fetchSimulation, resetSimulation, sendCallEvent } from "../../redux/actions/simulationActions.js";
import { BehaviourCard } from "./BehaviourCard.jsx";
import { ClockCard } from "./ClockCard.jsx";

const EVENTS = {
  WAITING_FOR_HOST: [
    { label: "Admit", body: { event: "ADMIT" } },
    { label: "Deny", body: { event: "DENY" } },
  ],
  IN_PROGRESS: [
    { label: "Host ends the call", body: { event: "HOST_END" } },
    { label: "Host removes the assistant", body: { event: "REMOVE" } },
    { label: "Short network drop", body: { event: "NETWORK_DROP", recoverOnAttempt: 1 } },
    { label: "Network drop without recovery", body: { event: "NETWORK_DROP", recoverOnAttempt: null } },
  ],
};

function ActiveCallsCard({ calls, isBusy }) {
  const dispatch = useDispatch();
  return (
    <Card title="Running call" description="Choose what happens in the meeting now.">
      {calls.length === 0 ? (
        <p className="text-ink-2">No call is running. Move the clock to the start of a call to get one.</p>
      ) : (
        calls.map((call) => (
          <div key={call.id} className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <Link to={ROUTES.CALL(call.id)} className="link">
                {call.meetingName}
              </Link>
              <StatusBadge map={CALL_STATUS} status={call.status} />
            </div>
            <div className="flex flex-wrap gap-2">
              {(EVENTS[call.status] ?? []).map(({ label, body }) => (
                <Button key={label} size="sm" disabled={isBusy} onClick={() => dispatch(sendCallEvent({ callId: call.id, body }))}>
                  {label}
                </Button>
              ))}
            </div>
            {call.status === "RECONNECTING" && (
              <p className="text-ink-2">The assistant tries again after 30 and 60 seconds of demo time. Move the clock forward to see it.</p>
            )}
          </div>
        ))
      )}
    </Card>
  );
}

const RESETS = {
  DEMO: { title: "Load the demo data?", confirmLabel: "Delete my data and load the demo", withDemoData: true },
  EMPTY: { title: "Start with an empty account?", confirmLabel: "Delete my data", withDemoData: false },
};

function ResetCard({ isBusy }) {
  const confirming = useModal();
  const reset = RESETS[confirming.value];
  return (
    <Card title="Start again" description="Both choices delete everything in this account and set the clock to the real time.">
      <div className="flex flex-wrap gap-2">
        <Button disabled={isBusy} onClick={() => confirming.open("DEMO")}>
          Load demo data
        </Button>
        <Button disabled={isBusy} onClick={() => confirming.open("EMPTY")}>
          Empty account
        </Button>
      </div>
      {reset && (
        <ConfirmModal
          danger
          title={reset.title}
          confirmLabel={reset.confirmLabel}
          action={() => resetSimulation(reset.withDemoData)}
          onClose={confirming.close}
        >
          <p>All schedules, calls, summaries, notifications and the Bridge connection of this account are deleted. It cannot be undone.</p>
          {reset.withDemoData && <p>Then the account is filled with invented schedules and calls.</p>}
        </ConfirmModal>
      )}
    </Card>
  );
}

function SimulationTools() {
  const { data, error } = useSelector((state) => state.simulation);
  const activeCalls = useSelector((state) => state.dashboard.data?.activeCalls ?? null) ?? [];
  const reload = useFetch(fetchSimulation);
  // Tells which call is next and which one is running.
  useFetch(fetchDashboard);
  const isBusy = data?.job.status === "RUNNING";

  if (error) {
    return (
      <Card>
        <ErrorState error={error} onRetry={reload} />
      </Card>
    );
  }
  if (!data) return <PageSkeleton />;
  return (
    <div className="space-y-5">
      {isBusy && <Alert kind="info">The simulation is playing the calls. The tools are available again in a moment.</Alert>}
      {data.job.status === "FAILED" && (
        <Alert kind="error" title="The last step did not finish">
          Check that the backend worker is running, then try again.
        </Alert>
      )}
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <ClockCard isBusy={isBusy} />
          <ActiveCallsCard calls={activeCalls} isBusy={isBusy} />
          <ResetCard isBusy={isBusy} />
        </div>
        {/* A reset on the server changes these values, so the form starts again. */}
        <BehaviourCard key={JSON.stringify(data.settings)} settings={data.settings} />
      </div>
    </div>
  );
}

// In live mode the endpoints of these tools do not exist, so nothing is loaded before the mode is known.
export default function SimulationPage() {
  const { data: config, error } = useSelector((state) => state.bridge.config);
  const reload = useFetch(fetchBridgeConfig);

  if (config && !config.isSimulation) {
    return (
      <Card>
        <EmptyState title="Page not available" action={<Button to={ROUTES.DASHBOARD}>Dashboard</Button>}>
          This page does not exist for real meetings.
        </EmptyState>
      </Card>
    );
  }
  return (
    <>
      <PageHead title="Simulation tools" description="Try everything without a real meeting. Nothing here contacts Bridge or an AI service." />
      {config ? (
        <SimulationTools />
      ) : error ? (
        <Card>
          <ErrorState error={error} onRetry={reload} />
        </Card>
      ) : (
        <PageSkeleton />
      )}
    </>
  );
}
