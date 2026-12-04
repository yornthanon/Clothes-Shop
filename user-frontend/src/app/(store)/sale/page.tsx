import { ShopListing } from "@/components/catalog/ShopListing";

type SearchParams = Promise<{ category?: string; gender?: string }>;

export const revalidate = 120;

export default async function SalePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  return <ShopListing collection="sale" category={params.category} gender={params.gender} />;
}
