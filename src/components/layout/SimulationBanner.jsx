import { FlaskConical, LoaderCircle } from "lucide-react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { ROUTES } from "../../constants/routes.js";
import { useNow } from "../../hooks/useNow.js";
import { useSimulationJob } from "../../hooks/useSimulationJob.js";
import { formatInstant } from "../../utils/format.js";

// Always visible in test mode, so nobody takes a simulated call for a real one.
export function SimulationBanner() {
  const now = useNow();
  const isRunning = useSimulationJob();
  const isLoaded = useSelector((state) => state.simulation.loaded);
  const timezone = useSelector((state) => state.auth.user.timezone);
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-gold/30 bg-gold-lt px-4 py-2 text-[13px] sm:px-6">
      <span className="flex items-center gap-2 font-semibold text-amber">
        <FlaskConical size={16} aria-hidden />
        Simulation
      </span>
      <span className="hidden text-ink-2 sm:inline">No real meetings are joined.</span>
      {isRunning ? (
        <span role="status" className="flex items-center gap-2 font-medium">
          <LoaderCircle size={14} className="animate-spin" aria-hidden />
          Playing the calls…
        </span>
      ) : (
        isLoaded && (
          <span>
            Demo time: <span className="font-medium">{formatInstant(now, timezone)}</span>
          </span>
        )
      )}
      <Link to={ROUTES.SIMULATION} className="link ml-auto">
        Simulation tools
      </Link>
    </div>
  );
}
