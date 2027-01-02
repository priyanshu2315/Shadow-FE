import { Play, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "../../components/buttons/Button.jsx";
import { Alert } from "../../components/feedback/Alert.jsx";
import { createPhotoPlayer } from "../../utils/photoPlayer.js";

function PlayingPhotos({ photos, frameDurationMs }) {
  const canvasRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let isOver = false;
    let player = null;
    createPhotoPlayer(canvasRef.current, { photos, frameDurationMs }).then(
      (created) => {
        if (isOver) return created.stop();
        player = created;
        return setFailed(false);
      },
      () => !isOver && setFailed(true),
    );
    return () => {
      isOver = true;
      player?.stop();
    };
  }, [photos, frameDurationMs]);

  return (
    <>
      <canvas ref={canvasRef} role="img" aria-label="The video of the agent" className="aspect-video w-full rounded-[var(--radius)] bg-navy" />
      {failed && <Alert kind="error">The photos cannot be played in this browser.</Alert>}
    </>
  );
}

// Plays the photos as the other people in the meeting see them.
export function PhotoPreview({ photos, frameDurationMs, autoPlay = false }) {
  const [wantsToPlay, setWantsToPlay] = useState(autoPlay);
  const isPlaying = wantsToPlay && photos.length > 0;
  return (
    <div className="space-y-3">
      {isPlaying ? (
        <PlayingPhotos photos={photos} frameDurationMs={frameDurationMs} />
      ) : (
        <div className="flex aspect-video w-full items-center justify-center rounded-[var(--radius)] bg-navy px-6 text-center text-white/80">
          {photos.length > 0 ? "Press Play to see the video of the agent." : "Add photos to see the video of the agent."}
        </div>
      )}
      <Button size="sm" icon={isPlaying ? Square : Play} disabled={photos.length === 0} onClick={() => setWantsToPlay(!isPlaying)}>
        {isPlaying ? "Stop" : "Play"}
      </Button>
    </div>
  );
}
