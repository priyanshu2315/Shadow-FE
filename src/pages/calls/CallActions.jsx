import { CalendarClock, FileText, Link2, LogOut, Pencil, RotateCcw, SkipForward, Trash2 } from "lucide-react";
import { useDispatch } from "react-redux";
import { Button } from "../../components/buttons/Button.jsx";
import { ConfirmModal } from "../../components/modals/ConfirmModal.jsx";
import { ROUTES } from "../../constants/routes.js";
import { useModal } from "../../hooks/useModal.js";
import { deleteCall, leaveCall, skipCall } from "../../redux/actions/callActions.js";
import { retrySummary } from "../../redux/actions/summaryActions.js";
import { formatCallTime, formatDate } from "../../utils/format.js";
import { notify } from "../../utils/notify.js";
import { CallEditModal } from "./CallEditModal.jsx";
import { MeetingLinkModal } from "./MeetingLinkModal.jsx";

const CONFIRM = {
  SKIP: {
    title: "Skip this call?",
    confirmLabel: "Skip this call",
    text: "Only this date is skipped. It cannot be undone.",
    thunk: skipCall,
    message: "Call skipped",
  },
  LEAVE: {
    title: "Leave now?",
    confirmLabel: "Leave now",
    text: "The assistant leaves the meeting. It does not join this call again.",
    thunk: leaveCall,
    message: "The assistant is leaving the call",
    danger: true,
  },
  DELETE: {
    title: "Delete this call?",
    confirmLabel: "Delete call",
    text: "The record of this call and its summary are deleted. It cannot be undone.",
    thunk: deleteCall,
    message: "Call deleted",
    danger: true,
  },
};

// Shows what the API allows for this call. `compact` leaves out what the call page offers anyway.
export function CallActions({ call, size = "md", compact = false, isEditing = false, onEditClosed, onDeleted }) {
  const dispatch = useDispatch();
  const editing = useModal(isEditing || null);
  const link = useModal();
  const confirming = useModal();
  const can = (action) => call.allowedActions.includes(action);
  const confirm = CONFIRM[confirming.value];

  const closeEdit = () => {
    editing.close();
    onEditClosed?.();
  };

  return (
    <div className="flex flex-wrap gap-2">
      {can("LEAVE") && (
        <Button size={size} variant="danger" icon={LogOut} onClick={() => confirming.open("LEAVE")}>
          Leave now
        </Button>
      )}
      {can("VIEW_SUMMARY") && (
        <Button size={size} variant={compact ? "secondary" : "primary"} icon={FileText} to={ROUTES.SUMMARY(call.id)}>
          View summary
        </Button>
      )}
      {can("RETRY_SUMMARY") && (
        <Button size={size} icon={RotateCcw} onClick={() => dispatch(retrySummary(call.id))}>
          Try summary again
        </Button>
      )}
      {can("EDIT") && (
        <Button
          size={size}
          variant={call.hasLink ? "secondary" : "primary"}
          icon={call.hasLink ? Pencil : Link2}
          onClick={() => editing.open()}
        >
          {call.hasLink ? "Edit" : "Add link"}
        </Button>
      )}
      {can("EDIT") && !compact && (
        <Button size={size} icon={CalendarClock} to={ROUTES.SCHEDULE_EDIT(call.scheduleId, call.id)}>
          Edit this and future calls
        </Button>
      )}
      {!compact && call.hasLink && (
        <Button size={size} icon={Link2} onClick={() => link.open()}>
          Meeting link
        </Button>
      )}
      {can("SKIP") && (
        <Button size={size} icon={SkipForward} onClick={() => confirming.open("SKIP")}>
          Skip
        </Button>
      )}
      {can("DELETE") && !compact && (
        <Button size={size} icon={Trash2} onClick={() => confirming.open("DELETE")}>
          Delete
        </Button>
      )}

      {editing.isOpen && can("EDIT") && <CallEditModal call={call} onClose={closeEdit} />}
      {link.isOpen && <MeetingLinkModal call={call} onClose={link.close} />}
      {confirm && (
        <ConfirmModal
          title={confirm.title}
          confirmLabel={confirm.confirmLabel}
          danger={confirm.danger}
          action={() => confirm.thunk(call.id)}
          onClose={confirming.close}
          onDone={() => {
            notify.success(confirm.message);
            if (confirming.value === "DELETE") onDeleted?.();
          }}
        >
          <p>
            <strong className="text-ink">{call.meetingName}</strong>, {formatDate(call.localDate)}, {formatCallTime(call)}
          </p>
          <p>{confirm.text}</p>
        </ConfirmModal>
      )}
    </div>
  );
}
