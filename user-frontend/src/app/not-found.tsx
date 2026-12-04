import Link from "next/link";
import { Page } from "@/components/layout/Page";

export default function NotFound() {
  return (
    <Page>
      <h1 className="font-display text-3xl font-extrabold uppercase">Page not found</h1>
      <p className="mt-3 text-neutral-600">That Puma-style URL is not a shop page. Continue in the catalog.</p>
      <Link href="/shop" className="mt-6 inline-flex bg-neutral-900 px-6 py-3 text-sm font-bold uppercase tracking-wide text-white">
        Shop all
      </Link>
    </Page>
  );
}
