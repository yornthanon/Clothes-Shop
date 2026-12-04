import { ShopListing } from "@/components/catalog/ShopListing";
import { shopQueryFromSegments } from "@/lib/plp";

export const revalidate = 120;

export default async function CatalogPage({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const { path = [] } = await params;
  return <ShopListing {...shopQueryFromSegments(path)} />;
}
