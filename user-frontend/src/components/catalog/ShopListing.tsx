import { ProductListing } from "@/components/catalog/ProductListing";
import { api } from "@/lib/api";
import { plpMetaFromQuery, type PlpQuery } from "@/lib/plp";
import type { Product } from "@/lib/types";
import { unstable_cache } from "next/cache";

const getProducts = unstable_cache(
  async (category?: string, gender?: string, q?: string) =>
    api.products({ category, gender, q }).catch(() => [] as Product[]),
  ["shop-products"],
  { revalidate: 120 },
);

export async function ShopListing(query: PlpQuery) {
  const meta = plpMetaFromQuery(query);
  const products = await getProducts(
    query.collection === "lifestyle" ? undefined : query.category,
    query.gender,
    query.q,
  );

  return <ProductListing products={products} meta={meta} />;
}
