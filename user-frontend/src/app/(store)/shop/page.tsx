import { ShopListing } from "@/components/catalog/ShopListing";

type SearchParams = Promise<{ category?: string; gender?: string; q?: string }>;

export const revalidate = 120;

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  return <ShopListing category={params.category} gender={params.gender} q={params.q} />;
}
