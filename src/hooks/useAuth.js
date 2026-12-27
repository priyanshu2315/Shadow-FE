import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/actions/authActions.js";
import { sessionEnded } from "../redux/sessionEnded.js";

export function useAuth() {
  const dispatch = useDispatch();
  const { token, user, signedOut } = useSelector((state) => state.auth);

  // Signs out in this browser even when the server cannot be reached.
  const signOut = useCallback(async () => {
    await dispatch(logout());
    dispatch(sessionEnded({ signedOut: true }));
  }, [dispatch]);

  return { isSignedIn: Boolean(token), token, user, signedOut, signOut };
}
