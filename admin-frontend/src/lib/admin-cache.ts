import type { Analytics, Category, InventoryItem, MediaItem, Product } from "./types";

const TTL_MS = 5 * 60_000;

type Bucket<T> = {
  data: T | null;
  at: number;
  inflight: Promise<T> | null;
};

function emptyBucket<T>(): Bucket<T> {
  return { data: null, at: 0, inflight: null };
}

function readSession<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at: number; data: T };
    if (Date.now() - parsed.at > TTL_MS) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

function writeSession<T>(key: string, data: T) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), data }));
  } catch {
    /* quota */
  }
}

function clearSession(key: string) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

function peekBucket<T>(bucket: Bucket<T>, key: string): T | null {
  if (bucket.data && Date.now() - bucket.at < TTL_MS) return bucket.data;
  const stored = readSession<T>(key);
  if (stored) {
    bucket.data = stored;
    bucket.at = Date.now();
    return stored;
  }
  return null;
}

function rememberBucket<T>(bucket: Bucket<T>, key: string, data: T) {
  bucket.data = data;
  bucket.at = Date.now();
  writeSession(key, data);
}

function forgetBucket<T>(bucket: Bucket<T>, key: string) {
  bucket.data = null;
  bucket.at = 0;
  bucket.inflight = null;
  clearSession(key);
}

function loadBucket<T>(bucket: Bucket<T>, key: string, fetcher: () => Promise<T>, force = false) {
  const cached = peekBucket(bucket, key);
  if (!force && cached) {
    if (!bucket.inflight) {
      bucket.inflight = fetcher()
        .then((data) => {
          rememberBucket(bucket, key, data);
          return data;
        })
        .catch(() => cached)
        .finally(() => {
          bucket.inflight = null;
        });
    }
    return Promise.resolve(cached);
  }
  if (!force && bucket.inflight) return bucket.inflight;
  bucket.inflight = fetcher()
    .then((data) => {
      rememberBucket(bucket, key, data);
      return data;
    })
    .finally(() => {
      bucket.inflight = null;
    });
  return bucket.inflight;
}

const productsBucket = emptyBucket<Product[]>();
const categoriesBucket = emptyBucket<Category[]>();
const inventoryBucket = emptyBucket<InventoryItem[]>();
const mediaBucket = emptyBucket<MediaItem[]>();
const analyticsBucket = emptyBucket<Analytics>();

const productById = new Map<number, Product>();
const productInflight = new Map<number, Promise<Product>>();

export function peekProducts() {
  return peekBucket(productsBucket, "vanna_admin_products");
}
export function loadProducts(fetcher: () => Promise<Product[]>, force = false) {
  return loadBucket(productsBucket, "vanna_admin_products", fetcher, force);
}
export function forgetProducts() {
  forgetBucket(productsBucket, "vanna_admin_products");
  productById.clear();
  forgetBucket(inventoryBucket, "vanna_admin_inventory");
  forgetBucket(mediaBucket, "vanna_admin_media");
}

export function peekProduct(id: number) {
  return productById.get(id) ?? null;
}
export function rememberProduct(product: Product) {
  productById.set(product.id, product);
}
export function loadProduct(id: number, fetcher: () => Promise<Product>) {
  const cached = productById.get(id);
  if (cached) return Promise.resolve(cached);
  const pending = productInflight.get(id);
  if (pending) return pending;
  const request = fetcher()
    .then((product) => {
      rememberProduct(product);
      return product;
    })
    .finally(() => {
      productInflight.delete(id);
    });
  productInflight.set(id, request);
  return request;
}

export function peekCategories() {
  return peekBucket(categoriesBucket, "vanna_admin_categories");
}
export function loadCategories(fetcher: () => Promise<Category[]>, force = false) {
  return loadBucket(categoriesBucket, "vanna_admin_categories", fetcher, force);
}
export function forgetCategories() {
  forgetBucket(categoriesBucket, "vanna_admin_categories");
}

export function peekInventory() {
  return peekBucket(inventoryBucket, "vanna_admin_inventory");
}
export function loadInventory(fetcher: () => Promise<InventoryItem[]>, force = false) {
  return loadBucket(inventoryBucket, "vanna_admin_inventory", fetcher, force);
}
export function rememberInventory(list: InventoryItem[]) {
  rememberBucket(inventoryBucket, "vanna_admin_inventory", list);
}

export function peekMedia() {
  return peekBucket(mediaBucket, "vanna_admin_media");
}
export function loadMedia(fetcher: () => Promise<MediaItem[]>, force = false) {
  return loadBucket(mediaBucket, "vanna_admin_media", fetcher, force);
}

export function peekAnalytics() {
  return peekBucket(analyticsBucket, "vanna_admin_analytics");
}
export function loadAnalytics(fetcher: () => Promise<Analytics>, force = false) {
  return loadBucket(analyticsBucket, "vanna_admin_analytics", fetcher, force);
}

type AdminFetchers = {
  analytics: () => Promise<Analytics>;
  products: () => Promise<Product[]>;
  categories: () => Promise<Category[]>;
  inventory: () => Promise<InventoryItem[]>;
  media: () => Promise<MediaItem[]>;
};

export function prefetchAdminLists(token: string, fetchers: AdminFetchers) {
  void loadAnalytics(fetchers.analytics);
  void loadProducts(fetchers.products);
  void loadCategories(fetchers.categories);
  window.setTimeout(() => {
    void loadInventory(fetchers.inventory);
    void loadMedia(fetchers.media);
  }, 250);
}

export function prefetchAdminRoute(href: string, token: string, fetchers: AdminFetchers) {
  if (href === "/") void loadAnalytics(fetchers.analytics);
  if (href === "/products") void loadProducts(fetchers.products);
  if (href === "/categories") void loadCategories(fetchers.categories);
  if (href === "/inventory") void loadInventory(fetchers.inventory);
  if (href === "/media") void loadMedia(fetchers.media);
}
