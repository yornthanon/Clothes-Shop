import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";
import { displayProductName } from "@/lib/plp";
import { productImageSrc } from "@/lib/images";
import { HomeRail } from "@/components/home/HomeRail";
import { ProductBuyBox } from "@/components/product/ProductBuyBox";
import { RecentlyViewed } from "@/components/product/RecentlyViewed";
import "@/components/home/home.css";
import "@/components/product/pdp.css";

type Params = Promise<{ slug: string }>;

function genderCrumb(gender: string) {
  if (gender === "WOMEN") return { label: "Shop All Women's", href: "/shop?gender=WOMEN" };
  if (gender === "KIDS") return { label: "Shop All Kids'", href: "/shop?gender=KIDS" };
  return { label: "Shop All Men's", href: "/shop?gender=MEN" };
}

function mixLook(hero: Product, pool: Product[], offset: number): Product[] {
  const rest = pool.filter((item) => item.id !== hero.id);
  const rotated = [...rest.slice(offset), ...rest.slice(0, offset)];
  const shoe = rotated.find((item) => item.categorySlug === "shoes");
  const bag = rotated.find((item) => item.categorySlug === "accessories");
  const clothes = rotated.filter((item) => item.categorySlug === "clothing");
  const picked: Product[] = [];
  const seen = new Set<number>([hero.id]);
  picked.push(hero);
  for (const item of [clothes[0], bag, clothes[1], shoe, ...rotated]) {
    if (!item || seen.has(item.id)) continue;
    seen.add(item.id);
    picked.push(item);
    if (picked.length === 5) break;
  }
  return picked;
}

export const revalidate = 120;

const getProduct = cache((slug: string) => api.product(slug));

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  try {
    const product = await getProduct((await params).slug);
    const title = displayProductName(product.name);
    const description =
      product.description?.trim() ||
      `Shop ${title} — VANNA sportswear. Clothing, shoes, and accessories.`;
    const images = product.imageUrl
      ? [{ url: product.imageUrl, alt: title }]
      : undefined;
    return {
      title,
      description,
      openGraph: {
        type: "website",
        siteName: "VANNA",
        title: `${title} | VANNA`,
        description,
        url: `/products/${product.slug}`,
        images,
      },
      twitter: {
        card: "summary_large_image",
        title: `${title} | VANNA`,
        description,
        images: product.imageUrl ? [product.imageUrl] : undefined,
      },
    };
  } catch {
    return { title: "Product" };
  }
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  let product: Product;
  let extras: Product[] = [];
  try {
    [product, extras] = await Promise.all([
      getProduct(slug),
      api.featured().catch(() => [] as Product[]),
    ]);
  } catch {
    notFound();
  }
  const others = extras.filter((item) => item.id !== product.id);
  const alsoLike = others.filter((item) => item.categorySlug === product.categorySlug).slice(0, 12);
  const together = others
    .filter((item) => item.categorySlug !== product.categorySlug)
    .slice(0, 12);
  const looks = [0, 4, 8]
    .map((offset) => mixLook(product, others, offset))
    .filter((group) => group.length >= 3);

  const shop = genderCrumb(product.gender);
  const title = displayProductName(product.name);
  const galleryCrops = ["full", "detail", "low", "side", "pack", "crop"];

  return (
    <div className="pdp">
      <div className="pdp-wrap">
        <nav className="pdp-crumb">
          <Link href="/">Home</Link>
          <span>•</span>
          <Link href={shop.href}>{shop.label}</Link>
          <span>•</span>
          <span>{title}</span>
        </nav>

        <div className="pdp-main">
          <div className="pdp-gallery">
            {galleryCrops.map((crop, index) => (
              <img
                key={crop}
                src={productImageSrc(product.imageUrl, index < 2 ? 900 : 640)}
                alt={`${title} ${index + 1}`}
                className={`pdp-shot pdp-shot-${crop}`}
                fetchPriority={index === 0 ? "high" : "low"}
                loading={index < 2 ? "eager" : "lazy"}
              />
            ))}
          </div>
          <ProductBuyBox product={product} />
        </div>
      </div>

      {looks.length > 0 ? (
        <section className="pdp-block">
          <h2>How to wear it</h2>
          <div className="pdp-looks">
            {looks.map((group, index) => (
              <Link key={index} href={`/products/${group[0].slug}`} prefetch className="pdp-look">
                {index === 0 ? <span className="pdp-look-tag">Shop the look</span> : null}
                <div className="pdp-look-media">
                  {group.map((item) => (
                    <img
                      key={item.id}
                      src={productImageSrc(item.imageUrl, 400)}
                      alt={item.name}
                      loading="lazy"
                    />
                  ))}
                </div>
                <span className="pdp-look-btn">Shop the look</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {alsoLike.length > 0 ? (
        <section className="pdp-block">
          <h2>You may also like</h2>
          <HomeRail products={alsoLike} />
        </section>
      ) : null}

      {together.length > 0 ? (
        <section className="pdp-block">
          <h2>Frequently bought together</h2>
          <HomeRail products={together} />
        </section>
      ) : null}

      <RecentlyViewed currentSlug={product.slug} products={[product, ...others]} />
    </div>
  );
}
