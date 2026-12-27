import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

export default defineConfig(({ command, mode }) => {
  if (command === "build" && !loadEnv(mode, process.cwd()).VITE_API_URL) {
    throw new Error("VITE_API_URL is not set. Copy .env.example to .env or set it in the build environment.");
  }
  return {
    plugins: [react(), tailwindcss()],
    // The backend allows only this origin by default (CORS_ORIGINS), so never switch ports silently.
    server: { port: 5173, strictPort: true },
    preview: { port: 5173, strictPort: true },
    test: {
      include: ["tests/**/*.test.js"],
      env: { VITE_API_URL: "http://localhost:4000/api" },
    },
  };
});
