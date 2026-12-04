"use client";

import Link from "next/link";

export function PromoBanner() {
  return (
    <aside className="flex min-h-10 items-center justify-center bg-white px-3 py-2 text-center text-black">
      <Link
        href="/shop"
        className="text-[10px] font-bold uppercase tracking-[0.06em] underline underline-offset-2 sm:text-xs sm:tracking-[0.12em] sm:underline-offset-4"
      >
        Get free shipping on orders $60+
      </Link>
    </aside>
  );
}
