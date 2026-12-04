"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { MediaItem } from "@/lib/types";
import { Pager, usePager } from "@/components/Pager";
import { loadMedia, peekMedia } from "@/lib/admin-cache";

export default function MediaPage() {
  const { token } = useAuth();
  const [list, setList] = useState<MediaItem[]>(() => peekMedia() ?? []);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    loadMedia(() => api.media(token))
      .then(setList)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load media"));
  }, [token]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list.filter((item) => !q || item.productName.toLowerCase().includes(q));
  }, [list, query]);

  const pager = usePager(visible, 8);

  useEffect(() => {
    pager.setPage(1);
  }, [query]);

  return (
    <div className="va-page">
      <h1 className="va-title">Media</h1>
      <p className="va-sub">{list.length} catalog images from Cloudinary and product records</p>
      {error ? <p className="va-error">{error}</p> : null}
      <div className="va-filters">
        <input className="va-input" placeholder="Search product" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="va-media-grid va-page-body">
        {pager.slice.map((item) => (
          <article key={`${item.slug}-${item.imageUrl}`} className="va-media-card">
            <img src={item.imageUrl} alt={item.productName} />
            <p>{item.productName}</p>
          </article>
        ))}
      </div>
      <Pager page={pager.page} pages={pager.pages} onPrev={pager.prev} onNext={pager.next} />
    </div>
  );
}
