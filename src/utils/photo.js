import { MAX_FILE_BYTES, MAX_PHOTO_LENGTH, PHOTO_SIZE, PHOTO_TYPES } from "../constants/photos.js";

const QUALITIES = [0.85, 0.7, 0.5];

// The part of a picture that fills the video tile: as large as possible and centred.
export function coverArea(width, height, target = PHOTO_SIZE) {
  const scale = Math.max(target.width / width, target.height / height);
  return {
    x: (target.width - width * scale) / 2,
    y: (target.height - height * scale) / 2,
    width: width * scale,
    height: height * scale,
  };
}

// A video element or bitmap as the JPEG data URL that the API accepts.
export function toPhoto(source, width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = PHOTO_SIZE.width;
  canvas.height = PHOTO_SIZE.height;
  const area = coverArea(width, height);
  canvas.getContext("2d").drawImage(source, area.x, area.y, area.width, area.height);
  let photo;
  for (const quality of QUALITIES) {
    photo = canvas.toDataURL("image/jpeg", quality);
    if (photo.length <= MAX_PHOTO_LENGTH) break;
  }
  return photo;
}

// Throws an Error with a text for the user.
export async function fileToPhoto(file) {
  if (!PHOTO_TYPES.includes(file.type)) throw new Error(`“${file.name}” is not a JPEG, PNG or WebP photo.`);
  if (file.size > MAX_FILE_BYTES) throw new Error(`“${file.name}” is larger than 10 MB.`);
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error(`“${file.name}” cannot be read. Choose another photo.`);
  }
  try {
    return toPhoto(bitmap, bitmap.width, bitmap.height);
  } finally {
    bitmap.close();
  }
}

const CAMERA_PROBLEMS = {
  NotAllowedError: "The camera is blocked. Allow it in the settings of your browser and try again.",
  NotFoundError: "No camera was found on this device.",
  NotReadableError: "Another app is using the camera. Close it and try again.",
};
export const cameraProblem = (error) => CAMERA_PROBLEMS[error.name] ?? "The camera could not be opened. You can upload photos instead.";

// Returns a new list.
export function movePhoto(photos, from, to) {
  const moved = [...photos];
  moved.splice(to, 0, ...moved.splice(from, 1));
  return moved;
}
