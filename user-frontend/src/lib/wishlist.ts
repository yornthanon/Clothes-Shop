const KEY = "vanna_wishlist";

export function getWishlist(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]") as string[];
  } catch {
    return [];
  }
}

export function isWishlisted(slug: string): boolean {
  return getWishlist().includes(slug);
}

export function toggleWishlist(slug: string): string[] {
  const current = getWishlist();
  const next = current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug];
  localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("vanna-wishlist"));
  return next;
}
