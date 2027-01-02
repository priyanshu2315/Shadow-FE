import { useCallback, useEffect, useRef, useState } from "react";
import { PHOTO_SIZE } from "../constants/photos.js";
import { cameraProblem } from "../utils/photo.js";

const stopTracks = (stream) => stream?.getTracks().forEach((track) => track.stop());

// Browsers offer the camera only on https and localhost.
export const hasCamera = () => Boolean(navigator.mediaDevices?.getUserMedia);

// The camera of this device. It runs only between `open` and `close`, and stops with the page.
export function useCamera() {
  const videoRef = useRef(null);
  // Grows with every open and close, so that an answer that comes too late is dropped.
  const version = useRef(0);
  const [stream, setStream] = useState(null);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState(null);

  const close = useCallback(() => {
    version.current += 1;
    setOpening(false);
    setStream(null);
  }, []);

  const open = async () => {
    version.current += 1;
    const current = version.current;
    setOpening(true);
    setError(null);
    try {
      const next = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: PHOTO_SIZE.width * 2 }, height: { ideal: PHOTO_SIZE.height * 2 }, facingMode: "user" },
        audio: false,
      });
      if (current !== version.current) return stopTracks(next);
      setStream(next);
    } catch (problem) {
      if (current !== version.current) return undefined;
      setError(cameraProblem(problem));
    }
    setOpening(false);
    return undefined;
  };

  useEffect(() => {
    if (!stream) return undefined;
    const video = videoRef.current;
    const [track] = stream.getVideoTracks();
    video.srcObject = stream;
    // Unplugged, or blocked while it was running.
    track.addEventListener("ended", close);
    return () => {
      track.removeEventListener("ended", close);
      video.srcObject = null;
      stopTracks(stream);
    };
  }, [stream, close]);

  useEffect(
    () => () => {
      version.current += 1;
    },
    [],
  );

  return { videoRef, isOpen: stream !== null, opening, error, open, close };
}
