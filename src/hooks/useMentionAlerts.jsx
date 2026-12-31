import { useCallback } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { MentionToast } from "../components/feedback/MentionToast.jsx";
import { ROUTES } from "../constants/routes.js";
import { showDesktopAlert } from "../utils/desktopAlert.js";

const VISIBLE_MS = 30_000;

// Shadow has left the call and somebody may be waiting for an answer, so this alert is louder than the others.
export function useMentionAlerts() {
  const navigate = useNavigate();
  return useCallback(
    ({ id, type, title, body, callId }) => {
      if (type !== "NAME_MENTIONED") return;
      const open = () => {
        toast.dismiss(id);
        navigate(ROUTES.CALL(callId));
      };
      toast.custom(<MentionToast title={title} body={body} onOpen={open} onClose={() => toast.dismiss(id)} />, {
        id,
        duration: VISIBLE_MS,
      });
      showDesktopAlert({ title, body, tag: id, onClick: open });
    },
    [navigate],
  );
}
