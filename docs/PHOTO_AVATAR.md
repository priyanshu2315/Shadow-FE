# Photo avatar testing

Shadow can send a looping gallery as the agent's video. The existing Bridge Agent name stays in place. Every video frame also contains `AGENT · Photo avatar`, with a one-second Agent card between loops. Photos play in their saved order at 120–1500 ms per photo (default 180 ms). This is a photo animation, not generated facial motion.

## Try the photo studio

1. Run `npm run db:generate` and `npm run db:deploy`, then restart the API and worker.
2. Open `http://localhost:4000/photo-studio/` and sign in with an existing Shadow account. On a server, use HTTPS for camera access.
3. Open the camera and take 5–7 photos, or upload JPEG, PNG or WebP files. Suggested order: forward, eyes closed, forward, eyes closed, forward, looking down, looking left. Reorder or remove frames with the buttons.
4. Name the gallery Office or Home, preview its speed and save it. Capture and upload happen in the frontend; saved photos live on the server so unattended calls work.
5. Choose the saved gallery in the schedule form, enter the link and times, and create the schedule. `Camera off` disables video. The studio can also save a dedicated Bridge agent token if the account is not connected.
6. In **live** mode the worker sends the gallery at the scheduled time. Check from another participant that the tile shows photos, the Agent card and the existing Agent name. Use Refresh call status or Leave now in the studio. **Simulation** saves the selection but sends no meeting video.

The main frontend (Shadow FE, a separate repository) has the same flow: **Photo Galleries** in the navigation, and the **Camera** choice when creating or editing a scheduler. The studio here stays useful for tests without that frontend. Both draw the preview with the same player; when `public/photo-studio/photo-player.js` changes, change `src/utils/photoPlayer.js` there too.

## Bridge controls

The existing `turnCameraOff` selector must identify the camera-on state. For versions that start with video off despite the preference, add an optional `turnCameraOn` selector matching only an enabled camera-on action. For the locally reviewed UI:

```json
{
  "turnCameraOn": "a.mute-video[aria-label=\"Turn on camera\"]",
  "turnCameraOff": "a.mute-video[aria-label=\"Turn off camera\"]"
}
```

The photo source is installed before Bridge loads. Video requests receive canvas tracks and audio requests receive silence. Physical device permission remains denied. Calls without a gallery keep the existing media-off behaviour. A photo call requires camera-on controls and a running generated track. A media failure ends the session instead of switching to a physical camera.

The shared player uses the browser's [canvas captureStream API](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/captureStream). Gallery bytes decode directly into bitmaps; playback needs no public image URLs or changes to Bridge's image content policy.

## API

All routes require the ordinary Shadow bearer token and return `{ "data": ... }`. Photo responses use `Cache-Control: no-store`.

| Method and path | Result |
| --- | --- |
| `GET /api/photo-galleries` | Owner's metadata, newest first, without image bytes |
| `POST /api/photo-galleries` | Create immutable gallery; HTTP 201 with metadata |
| `GET /api/photo-galleries/:id` | Owner's metadata plus ordered `photos` for preview |
| `DELETE /api/photo-galleries/:id` | HTTP 204; HTTP 409 `GALLERY_IN_USE` while referenced by a schedule or call |

Create body fields: `name` (1–60 characters), `frameDurationMs` (integer 120–1500, default 180), `photos` (5–7 JPEG data URLs of the form `data:image/jpeg;base64,...`). Each URL may contain at most 250,000 characters and encode an image no larger than 1280 × 720. The request limit is 2 MiB.

The studio converts uploads/captures to 640 × 360 JPEGs. The API checks dimensions, decodes and re-encodes to 640 × 360 JPEG (discarding metadata), then encrypts the ordered photos with the existing server encryption key. SVG, remote URLs and invalid images are rejected. Chromium is needed on the API host for decoding, as it already is for Bridge checks.

Each account may save 20 galleries. Save revised photos as a new gallery; existing contents are immutable. To delete a referenced gallery, change future schedules to another gallery or camera off, and remove referencing call history/closed schedules through the existing history APIs. A running call retains its gallery until it finishes.

`POST /api/schedules` and `PATCH /api/schedules/:id` accept `photoGalleryId` (UUID or null). Null means video off. `camera` and `microphone` remain false: the gallery is the separate generated-video choice. Schedule/call responses, duplicate defaults and edit previews return the gallery ID. Updates affect editable future calls; running/past calls keep their original selection. Recurring materialization inherits the schedule's gallery. Owners cannot select another account's gallery.

`GET /api/bridge/config` includes `capabilities.photoAvatar` with `available`, `reason`, `minPhotos` and `maxPhotos`. Physical-camera capability remains unavailable.

## Deployment and checks

The runtime image includes `public/photo-studio`. The nginx example routes `/photo-studio` to the API and permits 2 MiB on `/api/photo-galleries`. Apply equivalent routing/limits to other proxies. Ordinary API requests keep their smaller limit.

Automated checks use synthetic colour images, an isolated database and the fake Bridge site. They cover ownership, malformed uploads, schedule snapshots, browser capture/upload/preview/schedule interaction, and real WebRTC delivery between local peers. The frontend has its own tests. Real Bridge video is a separate integration check; the existing Agent name is already confirmed by the user.
