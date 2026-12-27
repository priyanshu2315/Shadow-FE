import { useRouteError } from "react-router-dom";
import { Button } from "../components/buttons/Button.jsx";
import { EmptyState } from "../components/feedback/EmptyState.jsx";

// Shown when a page crashes, or when its file no longer exists after a new version was published.
export function RouteError() {
  const error = useRouteError();
  console.error(error);
  return (
    <main className="grid min-h-dvh place-items-center">
      <EmptyState
        title="This page could not be shown"
        action={
          <Button variant="primary" onClick={() => window.location.reload()}>
            Reload
          </Button>
        }
      >
        Something went wrong. Your schedules are safe and keep running.
      </EmptyState>
    </main>
  );
}
