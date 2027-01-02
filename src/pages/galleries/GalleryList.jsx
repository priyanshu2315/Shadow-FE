import { Images, Play, Trash2 } from "lucide-react";
import { useSelector } from "react-redux";
import { Button } from "../../components/buttons/Button.jsx";
import { IconButton } from "../../components/buttons/IconButton.jsx";
import { EmptyState } from "../../components/feedback/EmptyState.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";
import { Skeleton } from "../../components/feedback/Skeleton.jsx";
import { Card } from "../../components/layout/Card.jsx";
import { ConfirmModal } from "../../components/modals/ConfirmModal.jsx";
import { Modal } from "../../components/modals/Modal.jsx";
import { useAuth } from "../../hooks/useAuth.js";
import { useFetch } from "../../hooks/useFetch.js";
import { useLocalFetch } from "../../hooks/useLocalFetch.js";
import { useModal } from "../../hooks/useModal.js";
import { deleteGallery, fetchGalleries, fetchGallery } from "../../redux/actions/galleryActions.js";
import { formatInstant, plural } from "../../utils/format.js";
import { notify } from "../../utils/notify.js";
import { PhotoPreview } from "./PhotoPreview.jsx";

function PreviewModal({ gallery, hasDraft, onCopy, onClose }) {
  const { data, error, reload } = useLocalFetch(fetchGallery, { id: gallery.id });
  return (
    <Modal title={gallery.name} onClose={onClose}>
      {error && <ErrorState error={error} onRetry={reload} />}
      {!error && !data && <Skeleton className="aspect-video w-full" />}
      {data && (
        <div className="space-y-4">
          <PhotoPreview photos={data.photos} frameDurationMs={data.frameDurationMs} autoPlay />
          <div className="border-t border-border pt-4">
            <p className="mb-3 text-ink-2">
              A saved gallery does not change. To replace a photo, copy the photos into a new gallery.
              {hasDraft && " Save or clear the photos you have added first."}
            </p>
            <Button
              disabled={hasDraft}
              onClick={() => {
                onCopy(data);
                onClose();
              }}
            >
              Copy into a new gallery
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

export function GalleryList({ hasDraft, onCopy }) {
  const { user } = useAuth();
  const { data, error } = useSelector((state) => state.galleries);
  const reload = useFetch(fetchGalleries);
  const preview = useModal();
  const deletion = useModal();

  const renderList = () => {
    if (error) return <ErrorState error={error} onRetry={reload} />;
    if (!data) return <Skeleton className="m-5 h-16" />;
    if (data.length === 0) {
      return (
        <EmptyState icon={Images} title="No galleries yet">
          Make one for every place you work from, for example Office and Home. Then choose it when you create a scheduler.
        </EmptyState>
      );
    }
    return (
      <ul className="divide-y divide-border">
        {data.map((gallery) => (
          <li key={gallery.id} className="flex items-center justify-between gap-3 px-5 py-3">
            <div className="min-w-0">
              <p className="font-medium break-words">{gallery.name}</p>
              <p className="text-[13px] text-ink-2">
                {plural(gallery.frameCount, "photo")}, {gallery.frameDurationMs} ms each. Saved {formatInstant(gallery.createdAt, user.timezone)}
              </p>
            </div>
            <div className="flex shrink-0">
              <IconButton icon={Play} label={`Preview ${gallery.name}`} onClick={() => preview.open(gallery)} />
              <IconButton icon={Trash2} label={`Delete ${gallery.name}`} onClick={() => deletion.open(gallery)} />
            </div>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <Card title="Your galleries" padded={false}>
      {renderList()}
      {preview.isOpen && <PreviewModal gallery={preview.value} hasDraft={hasDraft} onCopy={onCopy} onClose={preview.close} />}
      {deletion.isOpen && (
        <ConfirmModal
          danger
          title={`Delete ${deletion.value.name}?`}
          confirmLabel="Delete gallery"
          action={() => deleteGallery(deletion.value.id)}
          onClose={deletion.close}
          onDone={() => notify.success("Gallery deleted")}
        >
          <p>The photos are deleted from the server. It cannot be undone.</p>
          <p>A gallery that a scheduler or a past call uses cannot be deleted.</p>
        </ConfirmModal>
      )}
    </Card>
  );
}
