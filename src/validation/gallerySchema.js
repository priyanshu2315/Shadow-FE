import { array, number, object, string } from "yup";
import { FRAME_DURATION, PHOTO_COUNT } from "../constants/photos.js";

export const gallerySchema = object({
  name: string().trim().required("Enter a name, for example Office.").max(60, "Use at most 60 characters."),
  photos: array()
    .of(string().required())
    .min(PHOTO_COUNT.min, `Add at least ${PHOTO_COUNT.min} photos.`)
    .max(PHOTO_COUNT.max, `Use at most ${PHOTO_COUNT.max} photos.`),
  frameDurationMs: number().integer().min(FRAME_DURATION.min).max(FRAME_DURATION.max).required(),
});
