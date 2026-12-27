import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.jsx";
import { AUTH_STORAGE_KEY } from "./redux/store.js";
import "./styles/index.css";

// Another tab signed in or out: load again, so all tabs belong to the same user.
const tokenIn = (saved) => (saved ? JSON.parse(saved).token : undefined);
window.addEventListener("storage", ({ key, oldValue, newValue }) => {
  if (key === AUTH_STORAGE_KEY && tokenIn(oldValue) !== tokenIn(newValue)) window.location.reload();
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
