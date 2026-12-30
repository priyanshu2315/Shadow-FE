import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { ROUTES } from "../../constants/routes.js";
import { markNotificationRead } from "../../redux/actions/notificationActions.js";
import { formatInstant } from "../../utils/format.js";

// Where a notification leads to, and what the user can do there.
const TARGETS = {
  ADD_LINK: { label: "Add link", to: ({ callId }) => ROUTES.CALL_EDIT(callId) },
  EDIT_CALL: { label: "Choose another time", to: ({ callId }) => ROUTES.CALL_EDIT(callId) },
  VIEW_CALL: { label: "View call", to: ({ callId }) => ROUTES.CALL(callId) },
  JOIN_CALL: { label: "Open call", to: ({ callId }) => ROUTES.CALL(callId) },
  VIEW_SUMMARY: { label: "View summary", to: ({ callId }) => ROUTES.SUMMARY(callId) },
  RETRY_SUMMARY: { label: "View and try again", to: ({ callId }) => ROUTES.SUMMARY(callId) },
  RECONNECT_BRIDGE: { label: "Reconnect Bridge", to: () => ROUTES.BRIDGE },
};

export function NotificationItem({ notification, onOpen }) {
  const dispatch = useDispatch();
  const timezone = useSelector((state) => state.auth.user.timezone);
  const isUnread = !notification.readAt;
  const target = TARGETS[notification.action];
  // The call may have been deleted since; then there is nothing to open.
  const hasTarget = target && (notification.callId || notification.action === "RECONNECT_BRIDGE");
  const markRead = () => isUnread && dispatch(markNotificationRead(notification.id));

  return (
    <li className={`flex gap-3 border-t border-border px-5 py-4 first:border-t-0 ${isUnread ? "bg-blue-lt/50" : ""}`}>
      <span className={`mt-1.5 size-2 shrink-0 rounded-full ${isUnread ? "bg-blue" : ""}`} aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">
          {notification.title}
          {isUnread && <span className="sr-only"> (unread)</span>}
        </p>
        <p className="mt-0.5 break-words text-ink-2">{notification.body}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]">
          <span className="text-ink-2">{formatInstant(notification.createdAt, timezone)}</span>
          {hasTarget && (
            <Link
              to={target.to(notification)}
              className="link"
              onClick={() => {
                markRead();
                onOpen?.();
              }}
            >
              {target.label}
            </Link>
          )}
          {isUnread && (
            <button type="button" className="link" onClick={markRead}>
              Mark as read
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
