import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "../../components/buttons/Button.jsx";
import { EmptyState } from "../../components/feedback/EmptyState.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";
import { PageSkeleton } from "../../components/feedback/Skeleton.jsx";
import { FilterSelect } from "../../components/inputs/FilterSelect.jsx";
import { Card } from "../../components/layout/Card.jsx";
import { NotificationItem } from "../../components/layout/NotificationItem.jsx";
import { PageHead } from "../../components/layout/PageHead.jsx";
import { Pagination } from "../../components/tables/Pagination.jsx";
import { useFetch } from "../../hooks/useFetch.js";
import { useTableQuery } from "../../hooks/useTableQuery.js";
import { fetchNotifications, markAllNotificationsRead } from "../../redux/actions/notificationActions.js";
import { clearNotifications } from "../../redux/slices/notificationSlice.js";

const TABLE = { filters: ["unreadOnly"] };
const FILTERS = [{ value: "true", label: "Unread only" }];

export default function NotificationsPage() {
  const dispatch = useDispatch();
  const { query, isFiltered, setPage, setLimit, setFilter } = useTableQuery(TABLE);
  const { list, totalCount, loaded, error, unreadCount } = useSelector((state) => state.notifications);
  const { skip, limit } = query;
  const unreadOnly = query.unreadOnly === "true";
  const reload = useFetch(fetchNotifications, { query: { skip, limit, unreadOnly } });
  useEffect(
    () => () => {
      dispatch(clearNotifications());
    },
    [dispatch],
  );

  const renderList = () => {
    if (error) return <ErrorState error={error} onRetry={reload} />;
    if (!loaded) {
      return (
        <div className="p-5">
          <PageSkeleton />
        </div>
      );
    }
    if (list.length === 0) {
      return (
        <EmptyState title={isFiltered ? "No unread notifications" : "No notifications yet"}>
          Missing links, failed calls and new summaries appear here.
        </EmptyState>
      );
    }
    return (
      <ul>
        {list.map((notification) => (
          <NotificationItem key={notification.id} notification={notification} />
        ))}
      </ul>
    );
  };

  return (
    <>
      <PageHead
        title="Notifications"
        actions={
          unreadCount > 0 && <Button onClick={() => dispatch(markAllNotificationsRead())}>Mark all as read</Button>
        }
      />
      <Card padded={false}>
        <div className="border-b border-border p-4">
          <div className="sm:w-48">
            <FilterSelect label="All notifications" value={query.unreadOnly} onChange={(value) => setFilter("unreadOnly", value)} options={FILTERS} />
          </div>
        </div>
        {renderList()}
        {loaded && !error && totalCount > 0 && (
          <Pagination skip={skip} limit={limit} totalCount={totalCount} onPage={setPage} onLimit={setLimit} />
        )}
      </Card>
    </>
  );
}
