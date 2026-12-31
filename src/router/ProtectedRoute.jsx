import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { FullPageLoader } from "../components/feedback/FullPageLoader.jsx";
import { ROUTES } from "../constants/routes.js";
import { useAuth } from "../hooks/useAuth.js";
import { loginByEmailLink } from "../redux/actions/authActions.js";
import { isInFuture, signInToken } from "../utils/emailLink.js";
import { notify } from "../utils/notify.js";

// Signs in with the token of an email link. Afterwards ProtectedRoute shows the wanted page.
function EmailLinkSignIn({ token, page }) {
  const dispatch = useDispatch();
  const [hasFailed, setHasFailed] = useState(false);
  const wasSent = useRef(false);

  useEffect(() => {
    // React runs effects twice during development.
    if (wasSent.current) return;
    wasSent.current = true;
    dispatch(loginByEmailLink(token)).then((result) => {
      if (loginByEmailLink.fulfilled.match(result)) return;
      notify.error(result.payload.message);
      setHasFailed(true);
    });
  }, [dispatch, token]);

  return hasFailed ? <Navigate to={ROUTES.LOGIN} replace state={{ from: page }} /> : <FullPageLoader />;
}

// Remembers the wanted page, so a link from an email or a notification works after signing in.
export function ProtectedRoute() {
  const { isSignedIn, signedOut } = useAuth();
  const expiresAt = useSelector((state) => state.auth.expiresAt);
  const location = useLocation();
  const token = signInToken(location.hash);
  if (token) {
    const page = { pathname: location.pathname, search: location.search };
    const isStillSignedIn = isSignedIn && isInFuture(expiresAt);
    // Also takes the token out of the address bar.
    return isStillSignedIn ? <Navigate to={page} replace /> : <EmailLinkSignIn token={token} page={page} />;
  }
  if (isSignedIn) return <Outlet />;
  return <Navigate to={ROUTES.LOGIN} replace state={signedOut ? null : { from: location }} />;
}
