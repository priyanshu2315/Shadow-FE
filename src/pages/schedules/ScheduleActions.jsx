import { Copy, Pause, Pencil, Play, Trash2 } from "lucide-react";
import { useDispatch } from "react-redux";
import { Button } from "../../components/buttons/Button.jsx";
import { IconButton } from "../../components/buttons/IconButton.jsx";
import { ConfirmModal } from "../../components/modals/ConfirmModal.jsx";
import { ROUTES } from "../../constants/routes.js";
import { useModal } from "../../hooks/useModal.js";
import { deleteSchedule, pauseSchedule, resumeSchedule } from "../../redux/actions/scheduleActions.js";
import { notify } from "../../utils/notify.js";

const RUNNING_CALL = "A call that is running now continues. To end it, open the call and choose “Leave now”.";

const CONFIRM = {
  PAUSE: {
    title: "Pause this schedule?",
    confirmLabel: "Pause",
    text: "No calls are joined until you resume. Dates that pass in the meantime are skipped.",
    thunk: pauseSchedule,
    message: "Schedule paused.",
  },
  DELETE: {
    title: "Delete this schedule?",
    confirmLabel: "Delete schedule",
    text: "All future calls are cancelled. Past calls and their summaries stay in Meeting History. It cannot be undone.",
    thunk: deleteSchedule,
    message: "Schedule deleted. Past calls are kept.",
    danger: true,
  },
};

// Shows what the API allows for this schedule: as buttons on its page, as icons in the list.
export function ScheduleActions({ schedule, asIcons = false }) {
  const dispatch = useDispatch();
  const confirming = useModal();
  const confirm = CONFIRM[confirming.value];

  const resume = async () => {
    const result = await dispatch(resumeSchedule(schedule.id));
    if (resumeSchedule.fulfilled.match(result)) notify.success("Schedule resumed");
  };

  const actions = [
    { key: "EDIT", label: "Edit", icon: Pencil, to: ROUTES.SCHEDULE_EDIT(schedule.id) },
    { key: "PAUSE", label: "Pause", icon: Pause, onClick: () => confirming.open("PAUSE") },
    { key: "RESUME", label: "Resume", icon: Play, onClick: resume },
    { key: "DUPLICATE", label: "Duplicate", icon: Copy, to: ROUTES.SCHEDULE_DUPLICATE(schedule.id) },
    { key: "DELETE", label: "Delete", icon: Trash2, onClick: () => confirming.open("DELETE") },
  ].filter(({ key }) => schedule.allowedActions.includes(key));

  return (
    <div className={asIcons ? "flex md:justify-end" : "flex flex-wrap gap-2"}>
      {actions.map(({ key, label, ...action }) =>
        asIcons ? (
          <IconButton key={key} label={`${label} ${schedule.meetingName}`} {...action} />
        ) : (
          <Button key={key} {...action}>
            {label}
          </Button>
        ),
      )}
      {confirm && (
        <ConfirmModal
          title={confirm.title}
          confirmLabel={confirm.confirmLabel}
          danger={confirm.danger}
          action={() => confirm.thunk(schedule.id)}
          onClose={confirming.close}
          onDone={({ activeCallId }) =>
            notify.success(activeCallId ? `${confirm.message} The running call continues.` : confirm.message)
          }
        >
          <p>
            <strong className="text-ink">{schedule.meetingName}</strong>: {schedule.description}
          </p>
          <p>{confirm.text}</p>
          <p>{RUNNING_CALL}</p>
        </ConfirmModal>
      )}
    </div>
  );
}
