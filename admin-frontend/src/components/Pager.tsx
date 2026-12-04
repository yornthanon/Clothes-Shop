"use client";

import { useMemo, useState } from "react";

export const PAGE_SIZE = 8;

export function usePager<T>(items: T[], size = PAGE_SIZE) {
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(items.length / size));
  const safe = Math.min(page, pages);
  const slice = useMemo(() => {
    const start = (safe - 1) * size;
    return items.slice(start, start + size);
  }, [items, safe, size]);

  function prev() {
    setPage((p) => Math.max(1, p - 1));
  }

  function next() {
    setPage((p) => Math.min(pages, p + 1));
  }

  return { page: safe, pages, slice, prev, next, setPage };
}

export function Pager({
  page,
  pages,
  onPrev,
  onNext,
}: {
  page: number;
  pages: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  if (pages <= 1) return null;
  return (
    <div className="va-pager">
      <button type="button" onClick={onPrev} disabled={page <= 1} aria-label="Previous page">
        &lt;
      </button>
      <span>
        {page} / {pages}
      </span>
      <button type="button" onClick={onNext} disabled={page >= pages} aria-label="Next page">
        &gt;
      </button>
    </div>
  );
}
