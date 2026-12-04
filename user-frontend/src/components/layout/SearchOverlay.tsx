"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  function submit(e: FormEvent) {
    e.preventDefault();
    const query = q.trim();
    if (!query) return;
    onClose();
    router.push(`/shop?q=${encodeURIComponent(query)}`);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] bg-black/50" onClick={onClose}>
      <div className="bg-white px-4 py-8 text-black md:px-10" onClick={(e) => e.stopPropagation()}>
        <form onSubmit={submit} className="mx-auto flex max-w-3xl items-center gap-4">
          <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3-3" />
          </svg>
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="SEARCH"
            className="w-full border-b border-black py-2 text-xl font-bold uppercase tracking-wide outline-none placeholder:text-neutral-400"
          />
          <button type="button" onClick={onClose} className="text-xs font-bold uppercase tracking-wide">
            Close
          </button>
        </form>
      </div>
    </div>
  );
}
