import { useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useDebounce } from "use-debounce";
import {
  type DateRange,
  EMPTY_RANGE,
  hasRange,
} from "../../../../../components/ui/date/date-constants";
import { useInfiniteScrollSentinel } from "../../../../../hooks/user-infinite-scroll-sentinel";
import {
  DEFAULT_DIVISION_OUTGOING_SORT,
  DEFAULT_DIVISION_OUTGOING_STATUS,
  DIVISION_OUTGOING_PAGE_SIZE,
  type DivisionOutgoingStatusFilter,
} from "../constants";
import type {
  DivisionOutgoingDocument,
  DivisionOutgoingDocumentSortOrder,
} from "../types/division-outgoing-document.type";
import { useDivisionOutgoingDocuments } from "./api/use-division-outgoing-documents";

export function useDivisionOutgoingDocumentsTable() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<DivisionOutgoingStatusFilter>(
    DEFAULT_DIVISION_OUTGOING_STATUS,
  );
  // DateRangeFilter only emits a complete range or an empty one.
  const [dateRange, setDateRange] = useState<DateRange>(EMPTY_RANGE);
  const [sort, setSort] = useState<DivisionOutgoingDocumentSortOrder>(
    DEFAULT_DIVISION_OUTGOING_SORT,
  );

  const [debouncedSearch] = useDebounce(search.trim(), 400);
  const hasDateFilter = hasRange(dateRange);

  const filters = useMemo(
    () => ({
      limit: DIVISION_OUTGOING_PAGE_SIZE,
      search: debouncedSearch || undefined,
      status: status || undefined,
      sort,
      startDate: dateRange.start || undefined,
      endDate: dateRange.end || undefined,
    }),
    [debouncedSearch, status, sort, dateRange],
  );

  const {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useDivisionOutgoingDocuments(filters);

  const documents = useMemo<DivisionOutgoingDocument[]>(
    () => (data ? data.pages.flatMap((page) => page.data) : []),
    [data],
  );

  const hasFilters =
    !!search ||
    status !== DEFAULT_DIVISION_OUTGOING_STATUS ||
    hasDateFilter ||
    sort !== DEFAULT_DIVISION_OUTGOING_SORT;

  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // TODO: details page will be implemented later; route is a placeholder.
  const openDetails = useCallback(
    (doc: DivisionOutgoingDocument) => navigate(`/outgoing-route/${doc.id}`),
    [navigate],
  );

  const mobileScroll = useInfiniteScrollSentinel<HTMLDivElement>({
    onIntersect: loadMore,
    enabled: hasNextPage,
  });
  const desktopScroll = useInfiniteScrollSentinel<HTMLDivElement>({
    onIntersect: loadMore,
    enabled: hasNextPage,
  });

  const clearFilters = useCallback(() => {
    setSearch("");
    setStatus(DEFAULT_DIVISION_OUTGOING_STATUS);
    setDateRange(EMPTY_RANGE);
    setSort(DEFAULT_DIVISION_OUTGOING_SORT);
  }, []);

  return {
    openDetails,
    isLoading,
    isError,
    error,
    documents,
    hasFilters,
    clearFilters,
    search,
    setSearch,
    status,
    setStatus,
    dateRange,
    setDateRange,
    sort,
    setSort,
    hasNextPage,
    isFetchingNextPage,
    mobileScrollRef: mobileScroll.rootRef,
    mobileSentinelRef: mobileScroll.sentinelRef,
    desktopScrollRef: desktopScroll.rootRef,
    desktopSentinelRef: desktopScroll.sentinelRef,
  };
}
