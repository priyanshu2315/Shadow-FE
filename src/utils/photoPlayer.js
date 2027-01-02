// The same player as in the backend (public/photo-studio/photo-player.js), which draws the video of
// the agent in a meeting. Keep both equal, or this preview no longer shows what the others see.
export async function createPhotoPlayer(canvas, { photos, frameDurationMs = 180 }) {
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext("2d");
  const images = await Promise.all(photos.map(async (source) => {
    const bytes = Uint8Array.from(globalThis.atob(source.split(",")[1]), (char) => char.charCodeAt(0));
    return globalThis.createImageBitmap(new Blob([bytes], { type: "image/jpeg" }));
  }));
  if (!images.length) throw new Error("No photos");
  const started = performance.now();
  let lastFrameAt = 0;
  let stopped = false;
  const draw = () => {
    if (stopped) return;
    const elapsed = (performance.now() - started) % (images.length * frameDurationMs + 1000);
    ctx.fillStyle = "#102c37";
    ctx.fillRect(0, 0, 640, 360);
    if (elapsed >= 1000) {
      const image = images[Math.min(images.length - 1, Math.floor((elapsed - 1000) / frameDurationMs))];
      const scale = Math.max(640 / image.width, 360 / image.height);
      ctx.drawImage(image, (640 - image.width * scale) / 2, (360 - image.height * scale) / 2, image.width * scale, image.height * scale);
    } else {
      ctx.textAlign = "center";
      ctx.fillStyle = "#7ce6cf";
      ctx.font = "bold 48px sans-serif";
      ctx.fillText("AGENT", 320, 166);
      ctx.fillStyle = "#ffffff";
      ctx.font = "22px sans-serif";
      ctx.fillText("Photo avatar", 320, 208);
    }
    // Burned into every frame, so it also travels to the other participants.
    ctx.fillStyle = "rgba(8, 24, 31, 0.92)";
    ctx.fillRect(0, 316, 640, 44);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("AGENT · Photo avatar", 18, 345);
    lastFrameAt = performance.now();
  };
  draw();
  const timer = globalThis.setInterval(draw, 66);
  return {
    isRunning: () => !stopped && performance.now() - lastFrameAt < 2000,
    stop() { stopped = true; globalThis.clearInterval(timer); images.forEach((image) => image.close()); },
  };
}
