import { ShopListing } from "@/components/catalog/ShopListing";

export const revalidate = 120;

export default async function LifestylePage() {
  return <ShopListing collection="lifestyle" />;
}
