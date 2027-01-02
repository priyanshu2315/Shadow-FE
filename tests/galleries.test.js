import { describe, expect, it } from "vitest";
import { PHOTO_COUNT, POSES } from "../src/constants/photos.js";
import { copiedSchedule, emptySchedule, onlyAvailable, toChangePreviewBody, toChanges, toCreateBody, toFormValues } from "../src/pages/schedules/scheduleForm.js";
import { cameraProblem, coverArea, fileToPhoto, movePhoto } from "../src/utils/photo.js";
import { problemsOf } from "../src/validation/common.js";
import { gallerySchema } from "../src/validation/gallerySchema.js";

const user = { timezone: "Asia/Kolkata", notifyOnCompletion: true, notifyOnFailure: true };
const values = {
  ...emptySchedule(user),
  meetingName: "Standup",
  meetingUrl: "https://bridge-beta.vayuz.com/room?roomId=a",
  startDate: "2027-01-04",
  startTime: "10:00",
  endTime: "10:30",
};
const saved = (photoGalleryId) => ({ ...toFormValues({ ...values, untilDate: null, photoGalleryId }), photoGalleryId, untilDate: null, rejoinAfterSeconds: 60 });

describe("photo gallery of a schedule", () => {
  it("is sent only when one is chosen, so servers without galleries still work", () => {
    expect(toCreateBody(values, "id")).not.toHaveProperty("photoGalleryId");
    expect(toCreateBody({ ...values, photoGalleryId: "office" }, "id").photoGalleryId).toBe("office");
  });

  it("can be chosen, replaced and removed later", () => {
    const edit = (from, to) => toChanges(saved(from), { ...toFormValues(saved(from)), photoGalleryId: to });
    expect(edit(null, "")).toEqual({});
    expect(edit(undefined, "")).toEqual({});
    expect(edit("office", "office")).toEqual({});
    expect(edit(null, "office")).toEqual({ photoGalleryId: "office" });
    expect(edit("office", "home")).toEqual({ photoGalleryId: "home" });
    expect(edit("office", "")).toEqual({ photoGalleryId: null });
    expect(toChangePreviewBody(saved("office"), { ...toFormValues(saved("office")), photoGalleryId: "" }, {})).toEqual({ photoGalleryId: null });
  });

  it("is copied with the schedule, but only where the server can play photos", () => {
    const media = { microphone: { available: false }, camera: { available: false }, summary: { available: false } };
    const copy = { ...values, ...copiedSchedule({ photoGalleryId: "office", rejoinAfterSeconds: 60 }) };
    expect(onlyAvailable(copy, { ...media, photoAvatar: { available: true } }).photoGalleryId).toBe("office");
    expect(onlyAvailable(copy, media).photoGalleryId).toBe("");
  });
});

describe("new gallery", () => {
  const pathsOf = (gallery) => problemsOf(gallerySchema, gallery).map(({ path }) => path);
  const photos = (count) => Array(count).fill("data:image/jpeg;base64,AAAA");

  it("needs a name and 5 to 7 photos", () => {
    expect(pathsOf({ name: "Office", photos: photos(5), frameDurationMs: 180 })).toEqual([]);
    expect(pathsOf({ name: "Office", photos: photos(7), frameDurationMs: 1500 })).toEqual([]);
    expect(pathsOf({ name: " ", photos: photos(4), frameDurationMs: 180 }).sort()).toEqual(["name", "photos"]);
    expect(pathsOf({ name: "a".repeat(61), photos: photos(8), frameDurationMs: 100 }).sort()).toEqual(["frameDurationMs", "name", "photos"]);
  });

  it("has an instruction for every photo", () => {
    expect(POSES).toHaveLength(PHOTO_COUNT.max);
  });
});

describe("photos", () => {
  it("fill the video tile without being stretched", () => {
    expect(coverArea(1280, 720)).toEqual({ x: 0, y: 0, width: 640, height: 360 });
    expect(coverArea(360, 720)).toEqual({ x: 0, y: -460, width: 640, height: 1280 });
  });

  it("change places", () => {
    expect(movePhoto(["a", "b", "c"], 0, 1)).toEqual(["b", "a", "c"]);
    expect(movePhoto(["a", "b", "c"], 2, 1)).toEqual(["a", "c", "b"]);
  });

  it("are refused with a reason", async () => {
    await expect(fileToPhoto({ name: "a.gif", type: "image/gif", size: 1 })).rejects.toThrow(/not a JPEG/);
    await expect(fileToPhoto({ name: "a.jpg", type: "image/jpeg", size: 10_000_001 })).rejects.toThrow(/larger than 10 MB/);
    expect(cameraProblem({ name: "NotAllowedError" })).toMatch(/blocked/);
    expect(cameraProblem(new Error("?"))).toMatch(/upload/);
  });
});
