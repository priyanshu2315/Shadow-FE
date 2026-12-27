import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { Button } from "../../components/buttons/Button.jsx";
import { Alert } from "../../components/feedback/Alert.jsx";
import { Skeleton } from "../../components/feedback/Skeleton.jsx";
import { AuthLayout } from "../../components/layout/AuthLayout.jsx";
import { ROUTES } from "../../constants/routes.js";
import { useAuth } from "../../hooks/useAuth.js";
import { verifyEmail } from "../../redux/actions/authActions.js";

export default function VerifyEmailPage() {
  const dispatch = useDispatch();
  const { isSignedIn } = useAuth();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [error, setError] = useState(token ? null : "This link is incomplete. Open the link in the email again.");
  const [isDone, setIsDone] = useState(false);
  const wasSent = useRef(false);

  useEffect(() => {
    // The link works only once, and React runs effects twice during development.
    if (!token || wasSent.current) return;
    wasSent.current = true;
    dispatch(verifyEmail(token)).then((result) => {
      if (verifyEmail.fulfilled.match(result)) setIsDone(true);
      else setError(result.payload.message);
    });
  }, [dispatch, token]);

  return (
    <AuthLayout title="Confirm your email">
      <div className="space-y-4">
        {isDone && <Alert kind="success">Your email address is confirmed.</Alert>}
        {error && <Alert kind="error">{error}</Alert>}
        {!isDone && !error && (
          <div role="status" aria-label="Checking the link">
            <Skeleton className="h-12 w-full" />
          </div>
        )}
        <Button to={isSignedIn ? ROUTES.HOME : ROUTES.LOGIN} variant="primary" className="w-full">
          {isSignedIn ? "Continue" : "Go to sign in"}
        </Button>
      </div>
    </AuthLayout>
  );
}
