import { Copy, ExternalLink } from "lucide-react";
import { Alert } from "../../components/feedback/Alert.jsx";
import { Skeleton } from "../../components/feedback/Skeleton.jsx";
import { Button } from "../../components/buttons/Button.jsx";
import { Modal } from "../../components/modals/Modal.jsx";
import { useLocalFetch } from "../../hooks/useLocalFetch.js";
import { fetchCallLink } from "../../redux/actions/callActions.js";
import { notify } from "../../utils/notify.js";

// The full link is private. It is loaded only while this dialog is open.
export function MeetingLinkModal({ call, onClose }) {
  const { data, error } = useLocalFetch(fetchCallLink, { id: call.id });

  const copy = () =>
    // navigator.clipboard exists only on https and localhost.
    (navigator.clipboard?.writeText(data.meetingUrl) ?? Promise.reject()).then(
      () => {
        notify.success("Link copied");
        onClose();
      },
      () => notify.error("Copying is not possible here. Select the link and copy it."),
    );

  return (
    <Modal title="Meeting link" onClose={onClose}>
      <div className="space-y-4">
        {error && <Alert kind="error">{error.message}</Alert>}
        {!data && !error && <Skeleton className="h-10 w-full" />}
        {data && (
          <>
            <p className="mono rounded-[var(--radius)] bg-bg p-3 break-all select-all">{data.meetingUrl}</p>
            <div className="flex flex-wrap gap-2">
              <a
                href={data.meetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius)] bg-blue px-4 font-medium text-white hover:bg-blue-dk"
              >
                <ExternalLink size={16} aria-hidden />
                Open Bridge
              </a>
              <Button icon={Copy} onClick={copy}>
                Copy link
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
