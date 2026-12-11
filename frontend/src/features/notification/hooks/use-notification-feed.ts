import { useCallback, useMemo, useState } from "react";
import { useUser } from "../../../context/currentUser/use-user";
import { useInfiniteScrollSentinel } from "../../../hooks/user-infinite-scroll-sentinel";
import { getTypeOptionGroups } from "../constants";
import {
  NotificationSortOrder,
  type NotificationType,
} from "../enums/notification.enums";
import { groupByDay } from "../utils/notification-format";
import { useNotifications } from "./api/use-notification";
export type ReadFilter = "all" | "unread";

export function useNotificationFeed() {
  const { currentUser } = useUser();
  const roleId = currentUser?.role_id;

  const [readFilter, setReadFilter] = useState<ReadFilter>("all");
  const [type, setType] = useState<NotificationType | "">("");
  const [sort, setSort] = useState<NotificationSortOrder>(NotificationSortOrder.NEWEST);

  const query = useNotifications({
    type: type || undefined,
    unreadOnly: readFilter === "unread" ? true : undefined,
    sort,
  });

  const { hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage } = query;

  const notifications = useMemo(
    () => query.data?.pages.flatMap((page) => page.data) ?? [],
    [query.data],
  );

  // Grouped after flattening so a day that spans two pages stays one section.
  const groups = useMemo(() => groupByDay(notifications), [notifications]);

  const typeOptionGroups = useMemo(() => getTypeOptionGroups(roleId), [roleId]);

  // TODO: Re-add mark-as-read handlers (single + mark all) once the hook is rebuilt.

  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const { rootRef, sentinelRef } = useInfiniteScrollSentinel<HTMLDivElement>({
    onIntersect: loadMore,
    // Pause auto-loading after a failed page so we don't hammer the API in a loop.
    enabled: hasNextPage && !isFetchNextPageError,
  });

  function resetFilters() {
    setReadFilter("all");
    setType("");
  }

  return {
    roleId,
    readFilter,
    setReadFilter,
    type,
    setType,
    sort,
    setSort,
    hasFilters: readFilter !== "all" || type !== "",
    resetFilters,
    notifications,
    groups,
    typeOptionGroups,
    isLoading: query.isLoading,
    // Only a full-screen error when there is nothing to show; a failed
    // refetch or next page must never wipe an already-loaded list.
    isFatalError: query.isError && notifications.length === 0,
    isRefreshing: query.isRefetching && !isFetchingNextPage,
    refresh: () => query.refetch(),
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    retryNextPage: () => fetchNextPage(),
    scrollRef: rootRef,
    sentinelRef,
  };
}
