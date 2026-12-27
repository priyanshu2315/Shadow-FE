import { CloudAlert } from "lucide-react";
import { Button } from "../buttons/Button.jsx";
import { EmptyState } from "./EmptyState.jsx";

// `error` comes from the API layer: { status, code, message }.
export function ErrorState({ error, onRetry, backTo, backLabel }) {
  const isMissing = error.status === 404;
  return (
    <div role="alert">
      <EmptyState
        icon={CloudAlert}
        title={isMissing ? "Not found" : "This could not be loaded"}
        action={
          <div className="flex flex-wrap justify-center gap-2">
            {!isMissing && onRetry && (
              <Button variant="primary" onClick={onRetry}>
                Try again
              </Button>
            )}
            {backTo && <Button to={backTo}>{backLabel}</Button>}
          </div>
        }
      >
        {isMissing ? "It does not exist, or it has been deleted." : error.message}
      </EmptyState>
    </div>
  );
}
