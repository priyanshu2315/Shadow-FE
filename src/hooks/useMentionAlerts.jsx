import { useCallback } from "react";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { MentionToast } from "../components/feedback/MentionToast.jsx";
import { ROUTES } from "../constants/routes.js";
import { leaveCall } from "../redux/actions/callActions.js";
import { showDesktopAlert } from "../utils/desktopAlert.js";
import { notify } from "../utils/notify.js";

const VISIBLE_MS = 30_000;

// Somebody may be waiting for an answer, so this alert is louder than the others.
export function useMentionAlerts() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  return useCallback(
    ({ id, type, title, body, callId }) => {
      if (type !== "NAME_MENTIONED") return;
      const open = () => {
        toast.dismiss(id);
        navigate(ROUTES.CALL(callId));
      };
      const leave = async () => {
        const result = await dispatch(leaveCall(callId));
        if (leaveCall.rejected.match(result)) {
          notify.error(result.payload.message);
          return;
        }
        toast.dismiss(id);
        notify.success("The assistant is leaving the call");
      };
      toast.custom(
        <MentionToast title={title} body={body} onOpen={open} onLeave={leave} onClose={() => toast.dismiss(id)} />,
        { id, duration: VISIBLE_MS },
      );
      showDesktopAlert({ title, body, tag: id, onClick: open });
    },
    [dispatch, navigate],
  );
}
