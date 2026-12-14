import { useCallback } from "react";
import { useSearchParams } from "react-router";

const TAB_PARAM = "tab";

/**
 * Keeps the active dashboard tab in the URL (?tab=assignments) so it survives
 * refreshes, back/forward navigation and shared links.
 *
 * - An unknown or missing ?tab= value falls back to `defaultTab`.
 * - Other query params are preserved.
 * - Uses `replace` so switching tabs doesn't fill the history stack.
 *
 * Pass a module-level constant for `validTabs` so it stays referentially stable.
 */
export function useDashboardTab<T extends string>(
  validTabs: readonly T[],
  defaultTab: T,
) {
  const [searchParams, setSearchParams] = useSearchParams();

  const raw = searchParams.get(TAB_PARAM);
  const activeTab: T = validTabs.includes(raw as T) ? (raw as T) : defaultTab;

  const setActiveTab = useCallback(
    (next: T) => {
      setSearchParams(
        (prev) => {
          const params = new URLSearchParams(prev);
          params.set(TAB_PARAM, next);
          return params;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  return [activeTab, setActiveTab] as const;
}
