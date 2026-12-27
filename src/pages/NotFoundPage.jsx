import { Button } from "../components/buttons/Button.jsx";
import { EmptyState } from "../components/feedback/EmptyState.jsx";
import { Card } from "../components/layout/Card.jsx";
import { PageHead } from "../components/layout/PageHead.jsx";
import { ROUTES } from "../constants/routes.js";

export default function NotFoundPage() {
  return (
    <>
      <PageHead title="Page not found" />
      <Card>
        <EmptyState
          title="This page does not exist"
          action={
            <Button to={ROUTES.DASHBOARD} variant="primary">
              Go to the dashboard
            </Button>
          }
        />
      </Card>
    </>
  );
}
