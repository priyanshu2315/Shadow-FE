import { ArrowLeft, ArrowRight, Camera, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "../../components/buttons/Button.jsx";
import { IconButton } from "../../components/buttons/IconButton.jsx";
import { Alert } from "../../components/feedback/Alert.jsx";
import { FieldError } from "../../components/inputs/Field.jsx";
import { PHOTO_COUNT, PHOTO_TYPES, POSES } from "../../constants/photos.js";
import { hasCamera, useCamera } from "../../hooks/useCamera.js";
import { fileToPhoto, movePhoto, toPhoto } from "../../utils/photo.js";

function CameraBox({ camera, count, onTake }) {
  const isFull = count >= PHOTO_COUNT.max;
  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-[var(--radius)] bg-navy">
        {/* Mirrored like every selfie camera. The photo itself is not mirrored. */}
        <video ref={camera.videoRef} autoPlay muted playsInline aria-label="Your camera" className="aspect-video w-full -scale-x-100 object-cover" />
        <p aria-live="polite" className="absolute inset-x-0 bottom-0 bg-navy/85 px-4 py-2.5 text-center font-medium text-white">
          {isFull ? `You have ${PHOTO_COUNT.max} photos. Remove one to take another.` : `Photo ${count + 1} of ${PHOTO_COUNT.max}: ${POSES[count]}`}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" icon={Camera} disabled={isFull} onClick={() => onTake(camera.videoRef.current)}>
          Take photo
        </Button>
        <Button onClick={camera.close}>Close camera</Button>
      </div>
    </div>
  );
}

// Value: the photos as JPEG data URLs, in the order in which they are played.
export function PhotosField({ value, onChange, error, disabled = false }) {
  const camera = useCamera();
  const fileRef = useRef(null);
  const [reading, setReading] = useState(false);
  const [problem, setProblem] = useState(null);
  const isLocked = disabled || reading;
  const isFull = value.length >= PHOTO_COUNT.max;

  const change = (photos) => {
    setProblem(null);
    onChange(photos);
  };

  const take = (video) => {
    if (!video.videoWidth) return setProblem("The camera is still starting. Try again in a moment.");
    return change([...value, toPhoto(video, video.videoWidth, video.videoHeight)]);
  };

  const upload = async (event) => {
    const files = [...event.target.files];
    // Otherwise choosing the same file again would change nothing.
    event.target.value = "";
    if (files.length === 0) return;
    if (value.length + files.length > PHOTO_COUNT.max) {
      setProblem(`A gallery holds ${PHOTO_COUNT.max} photos. You can add ${PHOTO_COUNT.max - value.length} more.`);
      return;
    }
    setReading(true);
    try {
      change([...value, ...(await Promise.all(files.map(fileToPhoto)))]);
    } catch (readError) {
      setProblem(readError.message);
    }
    setReading(false);
  };

  return (
    <fieldset disabled={isLocked} className="min-w-0 space-y-4">
      <legend className="sr-only">Photos</legend>
      {camera.isOpen ? (
        <CameraBox camera={camera} count={value.length} onTake={take} />
      ) : (
        <ol className="list-decimal space-y-0.5 pl-5 text-ink-2">
          {POSES.map((pose, index) => (
            <li key={index}>{pose}</li>
          ))}
        </ol>
      )}
      <div className="flex flex-wrap gap-2">
        {!camera.isOpen && hasCamera() && (
          <Button variant="primary" icon={Camera} loading={camera.opening} onClick={camera.open}>
            Open camera
          </Button>
        )}
        <Button icon={Upload} loading={reading} disabled={isFull} onClick={() => fileRef.current.click()}>
          Upload photos
        </Button>
        <input ref={fileRef} type="file" multiple hidden accept={PHOTO_TYPES.join(",")} aria-label="Upload photos" onChange={upload} />
      </div>
      {!hasCamera() && (
        <Alert kind="info" title="The camera needs a secure address">
          Browsers open the camera only on https:// addresses and on localhost. Take the photos with your phone or camera app and upload them here.
        </Alert>
      )}
      {(problem ?? camera.error) && <Alert kind="error">{problem ?? camera.error}</Alert>}
      <div>
        <p className="font-medium">
          {value.length} of {PHOTO_COUNT.max} photos <span className="font-normal text-muted">(at least {PHOTO_COUNT.min})</span>
        </p>
        {value.length > 0 && (
          <ol className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {value.map((photo, index) => (
              // The same photo may be in the list twice, so the place is the only key.
              <li key={index} className="overflow-hidden rounded-[var(--radius)] border border-border">
                <img src={photo} alt={`Number ${index + 1}`} className="aspect-video w-full object-cover" />
                <div className="flex justify-between">
                  <IconButton icon={ArrowLeft} label={`Move photo ${index + 1} earlier`} disabled={index === 0} onClick={() => change(movePhoto(value, index, index - 1))} />
                  <IconButton icon={Trash2} label={`Remove photo ${index + 1}`} onClick={() => change(value.filter((_, place) => place !== index))} />
                  <IconButton
                    icon={ArrowRight}
                    label={`Move photo ${index + 1} later`}
                    disabled={index === value.length - 1}
                    onClick={() => change(movePhoto(value, index, index + 1))}
                  />
                </div>
              </li>
            ))}
          </ol>
        )}
        {error && <FieldError>{error}</FieldError>}
      </div>
    </fieldset>
  );
}
