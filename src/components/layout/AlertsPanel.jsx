import { Bell } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { ROUTES } from "../../constants/routes.js";
import { useFetch } from "../../hooks/useFetch.js";
import { useModal } from "../../hooks/useModal.js";
import { fetchRecentNotifications, markAllNotificationsRead } from "../../redux/actions/notificationActions.js";
import { Button } from "../buttons/Button.jsx";
import { IconButton } from "../buttons/IconButton.jsx";
import { Drawer } from "../drawers/Drawer.jsx";
import { EmptyState } from "../feedback/EmptyState.jsx";
import { ErrorState } from "../feedback/ErrorState.jsx";
import { PageSkeleton } from "../feedback/Skeleton.jsx";
import { NotificationItem } from "./NotificationItem.jsx";

// The bell in the top bar with the newest notifications.
export function AlertsPanel() {
  const dispatch = useDispatch();
  const panel = useModal();
  const { recent, unreadCount } = useSelector((state) => state.notifications);
  const reload = useFetch(fetchRecentNotifications);
  const items = recent.data?.array ?? [];

  return (
    <>
      <IconButton
        icon={Bell}
        label={`Notifications, ${unreadCount} unread`}
        onClick={() => panel.open()}
        className="relative"
      >
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-5 rounded-full bg-red px-1 text-center text-[11px] leading-5 font-semibold text-white" aria-hidden>
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </IconButton>
      {panel.isOpen && (
        <Drawer title="Notifications" onClose={panel.close}>
          <div className="flex gap-2 border-b border-border px-5 pb-3">
            <Button size="sm" to={ROUTES.NOTIFICATIONS} onClick={panel.close}>
              View all
            </Button>
            {unreadCount > 0 && (
              <Button size="sm" variant="ghost" onClick={() => dispatch(markAllNotificationsRead())}>
                Mark all as read
              </Button>
            )}
          </div>
          {recent.error ? (
            <ErrorState error={recent.error} onRetry={reload} />
          ) : !recent.loaded ? (
            <div className="p-5">
              <PageSkeleton />
            </div>
          ) : items.length === 0 ? (
            <EmptyState title="No notifications yet">Missing links, failed calls and new summaries appear here.</EmptyState>
          ) : (
            <ul>
              {items.map((item) => (
                <NotificationItem key={item.id} notification={item} onOpen={panel.close} />
              ))}
            </ul>
          )}
        </Drawer>
      )}
    </>
  );
}
