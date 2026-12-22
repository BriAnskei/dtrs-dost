import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDebounce } from "use-debounce";
import { useCursorPagination } from "../../../../hooks/use-cursor-pagination";
import { DEFAULT_PAGE_SIZE } from "../constants";
import type {
  DocumentAuditDirection,
  DocumentAuditEvent,
} from "../types/document-audit.types";
import { useDocumentAudits } from "./api/use-document-audits";

export function useDocumentAuditsTable() {
  const [search, setSearch] = useState("");
  const [direction, setDirection] = useState<DocumentAuditDirection | "">("");
  const [event, setEvent] = useState<DocumentAuditEvent | "">("");
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const desktopScrollRef = useRef<HTMLDivElement>(null);

  const [debouncedSearch] = useDebounce(search.trim(), 400);

  const filters = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      direction: direction || undefined,
      event: event || undefined,
      limit: pageSize,
    }),
    [debouncedSearch, direction, event, pageSize],
  );

  // Any change to the dataset sends us back to page 1.
  const resetKey = useMemo(() => JSON.stringify(filters), [filters]);

  const { cursor, pageIndex, hasPrevious, goNext, goPrevious, goFirst } =
    useCursorPagination(resetKey);

  const { data, isLoading, isFetching, isPlaceholderData, isError, error, refetch } =
    useDocumentAudits(filters, cursor);

  // Start each new page or result set at the top of the table.
  useEffect(() => {
    desktopScrollRef.current?.scrollTo({ top: 0 });
  }, [cursor, resetKey]);

  const audits = useMemo(() => data?.data ?? [], [data]);
  // While placeholder rows are shown, their cursor belongs to the old page.
  const nextCursor = isPlaceholderData ? null : (data?.nextCursor ?? null);
  const hasNext = nextCursor !== null;

  const hasFilters = !!search.trim() || !!direction || !!event;

  const clearFilters = useCallback(() => {
    setSearch("");
    setDirection("");
    setEvent("");
  }, []);

  const handleNext = useCallback(() => goNext(nextCursor), [goNext, nextCursor]);

  return {
    // data
    audits,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
    // filters
    search,
    setSearch,
    direction,
    setDirection,
    event,
    setEvent,
    hasFilters,
    clearFilters,
    // pagination
    pageIndex,
    pageSize,
    setPageSize,
    hasPrevious,
    hasNext,
    goFirst,
    goPrevious,
    goNext: handleNext,
    // layout
    desktopScrollRef,
  };
}
