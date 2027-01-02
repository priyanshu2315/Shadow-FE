import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";
import { Card } from "../../components/layout/Card.jsx";
import { useFetch } from "../../hooks/useFetch.js";
import { fetchTranscript } from "../../redux/actions/callActions.js";
import { formatInstantTime, plural } from "../../utils/format.js";
import { findPart, heardAsText } from "../../utils/transcript.js";

// The server does not announce every sentence, so the page asks while Shadow is in the call.
const RELOAD_MS = 10_000;

function Match({ mention }) {
  const heardAs = heardAsText(mention);
  return (
    <>
      Matched <strong className="font-semibold text-ink">“{mention.name}”</strong>
      {heardAs && <>, heard as “{heardAs}”</>}
    </>
  );
}

// Every time Shadow left because of a name: when, which name, and in which sentence.
export function MentionsCard({ call }) {
  const { data } = useSelector((state) => state.calls.transcript);
  if (call.mentions.length === 0) return null;
  const parts = data?.parts ?? [];
  return (
    <Card title="Name heard" description={`Shadow left ${plural(call.mentions.length, "time")} because of a name.`}>
      <ol className="space-y-4">
        {call.mentions.map((mention) => {
          const part = findPart(mention, parts);
          return (
            <li key={mention.id}>
              <p className="font-medium">{formatInstantTime(mention.heardAt, call.timezone)}</p>
              <p className="text-ink-2">
                <Match mention={mention} />
              </p>
              {part && (
                <p className="mt-1 border-l-2 border-border-2 pl-3 break-words">
                  {part.speaker && <strong className="font-semibold">{part.speaker}: </strong>}
                  {part.text}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

export function TranscriptCard({ call }) {
  const dispatch = useDispatch();
  const { data, error } = useSelector((state) => state.calls.transcript);
  const isJoined = call.status === "IN_PROGRESS";
  const reload = useFetch(fetchTranscript, { id: call.id });
  useEffect(() => {
    if (!isJoined) return undefined;
    const timer = setInterval(() => dispatch(fetchTranscript({ id: call.id, background: true })), RELOAD_MS);
    return () => clearInterval(timer);
  }, [dispatch, call.id, isJoined]);

  const timeOf = (instant) => formatInstantTime(instant, call.timezone);
  const parts = data?.parts ?? [];
  const mentionsOf = new Map(parts.map(({ id }) => [id, []]));
  for (const mention of call.mentions) mentionsOf.get(findPart(mention, parts)?.id)?.push(mention);

  return (
    <Card
      title="Full text"
      description="Written by a computer from the sound of the call, so words can be wrong. The names are those shown in Bridge; people who share a microphone appear as one. Nothing is written while Shadow is away."
    >
      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : !data ? (
        <p className="text-ink-2">Loading the text.</p>
      ) : parts.length === 0 ? (
        <p className="text-ink-2">
          {isJoined ? "Nobody has spoken yet. New text appears here by itself." : "There is no text for this call."}
        </p>
      ) : (
        <ol className="max-h-[32rem] space-y-3 overflow-y-auto">
          {parts.map(({ id, startedAt, speaker, text }, index) => (
            <li key={id} className="grid gap-x-4 sm:grid-cols-[5rem_1fr]">
              <time dateTime={startedAt} className="text-[13px] leading-6 text-ink-2">
                {timeOf(startedAt)}
              </time>
              <div className="min-w-0">
                {/* Texts of older calls have no names at all, so "Unknown speaker" appears only after a named person. */}
                {(speaker ?? null) !== (parts[index - 1]?.speaker ?? null) && (
                  <p className="font-semibold break-words">{speaker ?? "Unknown speaker"}</p>
                )}
                <p className="break-words">{text}</p>
                {mentionsOf.get(id).map((mention) => (
                  <p key={mention.id} className="mt-1 rounded-[var(--radius)] bg-amber-bg px-3 py-1.5 text-[13px] text-ink-2">
                    Shadow left here. <Match mention={mention} />
                  </p>
                ))}
              </div>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
