import { Badge } from "../../components/badges/Badge.jsx";
import { Button } from "../../components/buttons/Button.jsx";
import { Alert } from "../../components/feedback/Alert.jsx";
import { ROUTES } from "../../constants/routes.js";
import { plural } from "../../utils/format.js";

const has = (schedule, warning) => schedule.warnings.includes(warning);

// Problems are shown next to the status: a series stays "Scheduled" while single calls have problems.
export function WarningBadges({ schedule }) {
  return (
    <>
      {has(schedule, "LINKS_NEEDED") && <Badge variant="amber">{plural(schedule.missingLinkCount, "link")} needed</Badge>}
      {has(schedule, "RECONNECT_BRIDGE") && <Badge variant="red">Reconnect Bridge</Badge>}
    </>
  );
}

export function ScheduleWarnings({ schedule }) {
  return (
    <>
      {schedule.pauseReason === "BRIDGE_DISCONNECTED" && (
        <Alert kind="warning" title="Paused because Bridge was disconnected">
          Connect Bridge again, then choose “Resume”.
        </Alert>
      )}
      {has(schedule, "RECONNECT_BRIDGE") && (
        <Alert
          kind="error"
          title="Reconnect Bridge"
          action={
            <Button size="sm" to={ROUTES.BRIDGE}>
              Reconnect Bridge
            </Button>
          }
        >
          Calls of this schedule cannot be joined at the moment.
        </Alert>
      )}
      {has(schedule, "LINKS_NEEDED") && (
        <Alert kind="warning" title="Upcoming links needed">
          {plural(schedule.missingLinkCount, "planned call")} without a link. Add each link below when you receive it.
        </Alert>
      )}
    </>
  );
}
