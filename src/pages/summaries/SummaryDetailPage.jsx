import { RotateCcw, Trash2 } from "lucide-react";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { StatusBadge } from "../../components/badges/Badge.jsx";
import { Button } from "../../components/buttons/Button.jsx";
import { Alert } from "../../components/feedback/Alert.jsx";
import { EmptyState } from "../../components/feedback/EmptyState.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";
import { PageSkeleton } from "../../components/feedback/Skeleton.jsx";
import { Card } from "../../components/layout/Card.jsx";
import { PageHead } from "../../components/layout/PageHead.jsx";
import { ConfirmModal } from "../../components/modals/ConfirmModal.jsx";
import { SUMMARY_STATUS } from "../../constants/badges.js";
import { ROUTES } from "../../constants/routes.js";
import { useFetch } from "../../hooks/useFetch.js";
import { useModal } from "../../hooks/useModal.js";
import { deleteSummary, fetchSummary, retrySummary } from "../../redux/actions/summaryActions.js";
import { clearCurrentSummary } from "../../redux/slices/summarySlice.js";
import { formatCallTime, formatDate } from "../../utils/format.js";
import { notify } from "../../utils/notify.js";

function TextList({ title, items, empty }) {
  return (
    <Card title={title}>
      {items.length === 0 ? (
        <p className="text-ink-2">{empty}</p>
      ) : (
        <ul className="list-disc space-y-1.5 pl-5">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </Card>
  );
}

// A heading with sentences below it, for example a topic or a person.
function SectionsCard({ title, description, sections }) {
  if (sections.length === 0) return null;
  return (
    <Card title={title} description={description}>
      <div className="space-y-5">
        {sections.map(({ heading, lines }) => (
          <section key={heading}>
            <h3 className="font-semibold break-words">{heading}</h3>
            <ul className="mt-1.5 max-w-prose list-disc space-y-1.5 pl-5">
              {lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Card>
  );
}

function SummaryContent({ content }) {
  // Older summaries have only a short list instead of topics and people.
  const topics = content.topics ?? [];
  const speakers = content.speakers ?? [];
  return (
    <div className="space-y-5">
      {content.isSimulated && (
        <Alert kind="info" title="Simulated summary">
          This text is invented. It does not describe a real meeting.
        </Alert>
      )}
      {content.isPartial && (
        <Alert kind="warning" title="Partial summary">
          The assistant was not connected for the whole call, so parts of the meeting are missing.
        </Alert>
      )}
      <Card title="Overview">
        <p className="max-w-prose">{content.overview}</p>
      </Card>
      <SectionsCard title="What was discussed" sections={topics.map(({ title, details }) => ({ heading: title, lines: details }))} />
      <SectionsCard
        title="Who said what"
        description="The names are those shown in Bridge."
        sections={speakers.map(({ name, points }) => ({ heading: name, lines: points }))}
      />
      {topics.length === 0 && (
        <TextList title="Discussion points" items={content.discussionPoints} empty="No discussion points were recorded." />
      )}
      <TextList title="Decisions" items={content.decisions} empty="No decisions were stated." />
      <Card title="Action items">
        {content.actionItems.length === 0 ? (
          <p className="text-ink-2">No action items were stated.</p>
        ) : (
          <ul className="divide-y divide-border">
            {content.actionItems.map((item) => (
              <li key={`${item.text}-${item.owner}`} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-3 first:pt-0 last:pb-0">
                <span className="font-medium">{item.text}</span>
                <span className="text-ink-2">
                  {item.owner} · {item.dueDate}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <TextList title="Mentions" items={content.mentions} empty="Nobody was mentioned." />
    </div>
  );
}

const WITHOUT_CONTENT = {
  OFF: { title: "Summary is off", text: "No summary was requested for this call." },
  PENDING: { title: "Not ready yet", text: "The summary is written after the call. A long call takes some minutes. This page updates by itself." },
  GENERATING: { title: "The summary is being written", text: "A long call takes some minutes. This page updates by itself." },
  UNAVAILABLE: { title: "No summary available", text: "There is no summary for this call." },
  FAILED: { title: "The summary could not be created", text: "The result of the call has not changed. You can try again." },
};

function SummaryDetail({ callId }) {
  const dispatch = useDispatch();
  const { data, error } = useSelector((state) => state.summaries.current);
  const reload = useFetch(fetchSummary, { callId });
  const deletion = useModal();
  useEffect(
    () => () => {
      dispatch(clearCurrentSummary());
    },
    [dispatch],
  );

  if (error) {
    return (
      <Card>
        <ErrorState error={error} onRetry={reload} backTo={ROUTES.SUMMARIES} backLabel="AI Summaries" />
      </Card>
    );
  }
  if (!data) return <PageSkeleton />;
  const { call, status, content, reasonLabel, canRetry } = data;
  const placeholder = WITHOUT_CONTENT[status];

  return (
    <>
      <PageHead
        title={`Summary: ${call.meetingName}`}
        badge={<StatusBadge map={SUMMARY_STATUS} status={status} />}
        description={`${formatDate(call.localDate)}, ${formatCallTime(call)}`}
        actions={
          <>
            <Button to={ROUTES.CALL(callId)}>View call</Button>
            {content && (
              <Button icon={Trash2} onClick={() => deletion.open()}>
                Delete summary
              </Button>
            )}
          </>
        }
      />
      {content ? (
        <SummaryContent content={content} />
      ) : (
        <Card>
          <EmptyState
            title={placeholder.title}
            action={
              canRetry && (
                <Button variant="primary" icon={RotateCcw} onClick={() => dispatch(retrySummary(callId))}>
                  Try again
                </Button>
              )
            }
          >
            {["UNAVAILABLE", "FAILED"].includes(status) && reasonLabel ? reasonLabel : placeholder.text}
          </EmptyState>
        </Card>
      )}
      {deletion.isOpen && (
        <ConfirmModal
          danger
          title="Delete this summary?"
          confirmLabel="Delete summary"
          action={() => deleteSummary(callId)}
          onClose={deletion.close}
          onDone={() => notify.success("Summary deleted")}
        >
          <p>The call and its result stay. The summary cannot be restored.</p>
        </ConfirmModal>
      )}
    </>
  );
}

export default function SummaryDetailPage() {
  const { callId } = useParams();
  return <SummaryDetail key={callId} callId={callId} />;
}
