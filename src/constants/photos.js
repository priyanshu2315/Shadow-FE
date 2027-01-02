// The limits of the API (docs/PHOTO_AVATAR.md).
export const PHOTO_COUNT = { min: 5, max: 7 };
export const FRAME_DURATION = { min: 120, max: 1500, step: 10, default: 180 };
export const MAX_PHOTO_LENGTH = 250_000;

export const PHOTO_SIZE = { width: 640, height: 360 };
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_FILE_BYTES = 10_000_000;

// What to do for each photo. Played in this order it looks like two blinks and two glances.
export const POSES = [
  "Look into the camera",
  "Close your eyes",
  "Look into the camera",
  "Close your eyes again",
  "Look into the camera",
  "Look slightly down, at the screen",
  "Look to the left",
];
