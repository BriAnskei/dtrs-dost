import { useMemo } from "react";
import { useParams } from "react-router";
import { getStatusInfo } from "../constant";
import { useIncomingDocumentTracking } from "./api/use-incoming-document-tracking";

export type TrackingErrorKind = "invalid-link" | "unavailable";

const INVALID_LINK_STATUSES = [400, 401, 403, 404, 410];

function getErrorKind(error: unknown): TrackingErrorKind {
  const status = (error as { response?: { status?: number } } | null)?.response?.status;
  return status && INVALID_LINK_STATUSES.includes(status)
    ? "invalid-link"
    : "unavailable";
}

/** Everything the public tracking page needs: token, data, loading/error state, refresh. */
export function useTrackingPage() {
  const { token = "" } = useParams<{ token: string }>();
  const query = useIncomingDocumentTracking(token);

  const data = query.data ?? null;
  const statusInfo = useMemo(() => (data ? getStatusInfo(data) : null), [data]);

  // No token in the URL: the query is disabled, so treat it as a bad link.
  const errorKind: TrackingErrorKind | null = !token
    ? "invalid-link"
    : query.isError
      ? getErrorKind(query.error)
      : null;

  return {
    data,
    statusInfo,
    errorKind,
    isLoading: !!token && query.isPending,
    isRefreshing: query.isFetching,
    /** ISO string, so it works with the shared formatTime(). */
    lastCheckedAt: query.dataUpdatedAt
      ? new Date(query.dataUpdatedAt).toISOString()
      : null,
    refresh: () => {
      void query.refetch();
    },
  };
}
