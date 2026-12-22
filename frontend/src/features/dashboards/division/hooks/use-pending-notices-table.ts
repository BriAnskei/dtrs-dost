import { useState } from "react";
import type { DivisionPendingNotice } from "../types/division-dashboard-overview.types";
import { usePendingDivisionNotices } from "./api/use-pending-division-notices";

export const NOTICE_PAGE_SIZE_OPTIONS = [5, 10, 20];
const DEFAULT_NOTICE_PAGE_SIZE = 5;

// Stable reference, so an empty page doesn't look like new data to the shell.
const NO_NOTICES: DivisionPendingNotice[] = [];

export function usePendingNoticesTable() {
  const [pageSize, setPageSize] = useState(DEFAULT_NOTICE_PAGE_SIZE);
  const [pageIndex, setPageIndex] = useState(0);

  const query = usePendingDivisionNotices(pageSize);
  const pages = query.data?.pages ?? [];

  // A refetch can leave fewer pages than before.
  const safeIndex = Math.min(pageIndex, Math.max(pages.length - 1, 0));
  const notices = pages[safeIndex]?.data ?? NO_NOTICES;

  const goNext = async () => {
    if (safeIndex < pages.length - 1) {
      setPageIndex(safeIndex + 1);
      return;
    }
    const result = await query.fetchNextPage();
    if ((result.data?.pages.length ?? 0) > safeIndex + 1) {
      setPageIndex(safeIndex + 1);
    }
  };

  return {
    notices,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    // Keep loaded rows on screen if a later request fails.
    isError: query.isError && !query.data,
    error: query.error,
    refetch: query.refetch,
    pageIndex: safeIndex,
    pageSize,
    setPageSize: (size: number) => {
      setPageSize(size);
      setPageIndex(0);
    },
    hasPrevious: safeIndex > 0,
    hasNext: safeIndex < pages.length - 1 || query.hasNextPage,
    goFirst: () => setPageIndex(0),
    goPrevious: () => setPageIndex(Math.max(safeIndex - 1, 0)),
    goNext: () => void goNext(),
  };
}
