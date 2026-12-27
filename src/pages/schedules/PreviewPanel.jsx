import { Badge, StatusBadge } from "../../components/badges/Badge.jsx";
import { Alert } from "../../components/feedback/Alert.jsx";
import { Skeleton } from "../../components/feedback/Skeleton.jsx";
import { RadioField } from "../../components/inputs/RadioField.jsx";
import { Card } from "../../components/layout/Card.jsx";
import { CHANGE_STATUS } from "../../constants/badges.js";
import { OVERRIDE_POLICIES } from "../../constants/options.js";
import { formatCallTime, formatDate, plural } from "../../utils/format.js";

function PreviewFrame({ title, preview, placeholder, children }) {
  const { data, error, loading } = preview;
  return (
    <Card title={title}>
      <div aria-live="polite" aria-busy={loading} className={`space-y-4 ${loading && data ? "opacity-60" : ""}`}>
        {placeholder && <p className="text-ink-2">{placeholder}</p>}
        {!placeholder && error && <Alert kind="error">{error.message}</Alert>}
        {!placeholder && !error && !data && <Skeleton className="h-24 w-full" />}
        {!placeholder && !error && data && children(data)}
      </div>
    </Card>
  );
}

const CallLine = ({ call, badge }) => (
  <li className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2.5 first:pt-0 last:pb-0">
    <div>
      <p className="font-medium">{formatDate(call.localDate)}</p>
      <p className="text-[13px] text-ink-2">{formatCallTime(call)}</p>
      {call.timeIssue === "NONEXISTENT" && (
        <p className="text-[13px] font-medium text-amber">This time does not exist because the clocks change. This date is skipped.</p>
      )}
      {call.timeIssue === "AMBIGUOUS" && (
        <p className="text-[13px] font-medium text-amber">This time happens twice because the clocks change. The first one is used.</p>
      )}
    </div>
    <div className="flex gap-1.5">{badge}</div>
  </li>
);

const LinkBadge = ({ hasLink }) => <Badge variant={hasLink ? "green" : "amber"}>{hasLink ? "Has link" : "Needs link"}</Badge>;

const Conflict = ({ conflict }) =>
  conflict && (
    <Alert kind="error" title="Overlapping call">
      {conflict.message}
    </Alert>
  );

// The next dates of a new schedule.
export function CreatePreview({ preview, isReady }) {
  return (
    <PreviewFrame
      title="Preview"
      preview={preview}
      placeholder={isReady ? null : "Choose the date, the times and, for a series, the weekdays. The next dates appear here."}
    >
      {(data) => (
        <>
          <p className="font-semibold">{data.description}</p>
          <Conflict conflict={data.conflict} />
          <ul className="divide-y divide-border">
            {data.calls.map((call) => (
              <CallLine key={call.localDate} call={call} badge={<LinkBadge hasLink={call.hasLink} />} />
            ))}
          </ul>
          {data.hasMoreDates && <p className="text-[13px] text-ink-2">The series continues after these dates.</p>}
          {data.upcomingLinksNeeded && <Alert kind="warning">Later dates need their own links. You can add them after saving.</Alert>}
        </>
      )}
    </PreviewFrame>
  );
}

const SHOWN_CHANGES = 5;

// What an edit does to the planned calls.
export function ChangePreview({ preview, isReady, policy, onPolicyChange, policyError }) {
  return (
    <PreviewFrame title="What changes" preview={preview} placeholder={isReady ? null : "Nothing has changed yet."}>
      {(data) => (
        <>
          <p className="font-semibold">{data.description}</p>
          <Conflict conflict={data.conflict} />
          {data.overriddenCalls.length > 0 && (
            <div className="space-y-3 rounded-[var(--radius)] bg-bg p-4">
              <p>
                {data.overriddenCalls.length === 1 ? "One date has its own settings: " : `${data.overriddenCalls.length} dates have their own settings: `}
                <strong>{data.overriddenCalls.map((call) => formatDate(call.localDate)).join("; ")}</strong>
              </p>
              <RadioField
                stacked
                name="overridePolicy"
                label="What should happen to them?"
                options={OVERRIDE_POLICIES}
                value={policy}
                onChange={onPolicyChange}
                error={policyError}
              />
            </div>
          )}
          {data.calls.length === 0 ? (
            <p className="text-ink-2">No planned call changes.</p>
          ) : (
            <>
              <p className="text-[13px] text-ink-2">{plural(data.calls.length, "planned call")} affected</p>
              <ul className="divide-y divide-border">
                {data.calls.slice(0, SHOWN_CHANGES).map((call) => (
                  <CallLine
                    key={`${call.change}-${call.localDate}`}
                    call={call}
                    badge={
                      <>
                        <StatusBadge map={CHANGE_STATUS} status={call.change} />
                        {call.change !== "REMOVED" && !call.hasLink && <LinkBadge hasLink={false} />}
                      </>
                    }
                  />
                ))}
              </ul>
              {data.calls.length > SHOWN_CHANGES && (
                <p className="text-[13px] text-ink-2">and {data.calls.length - SHOWN_CHANGES} more</p>
              )}
            </>
          )}
        </>
      )}
    </PreviewFrame>
  );
}
