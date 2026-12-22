import { useCallback, useState } from "react";

type Cursor = string | undefined;

interface CursorState {
  key: string;
  stack: Cursor[];
}

const FIRST_PAGE: Cursor[] = [undefined];

/**
 * Page-style navigation on top of a forward-only cursor API.
 *
 * The server only returns `nextCursor`, so we remember every cursor we've
 * visited in a stack. "Previous" pops it, "Next" pushes the new cursor.
 *
 * `resetKey` should change whenever the dataset changes (filters, page size).
 * When it does, the stack is discarded during render, so there is no effect,
 * no request with a stale cursor, and no old page restored later.
 */
export function useCursorPagination(resetKey: string) {
  const [state, setState] = useState<CursorState>({
    key: resetKey,
    stack: FIRST_PAGE,
  });

  const isStale = state.key !== resetKey;
  if (isStale) {
    setState({ key: resetKey, stack: FIRST_PAGE });
  }

  const stack = isStale ? FIRST_PAGE : state.stack;
  const pageIndex = stack.length - 1;
  const cursor = stack[pageIndex];
  const hasPrevious = pageIndex > 0;

  const goNext = useCallback((nextCursor: string | null | undefined) => {
    if (!nextCursor) return;
    setState((prev) => ({ ...prev, stack: [...prev.stack, nextCursor] }));
  }, []);

  const goPrevious = useCallback(() => {
    setState((prev) =>
      prev.stack.length <= 1 ? prev : { ...prev, stack: prev.stack.slice(0, -1) },
    );
  }, []);

  const goFirst = useCallback(() => {
    setState((prev) => ({ ...prev, stack: FIRST_PAGE }));
  }, []);

  return { cursor, pageIndex, hasPrevious, goNext, goPrevious, goFirst };
}
