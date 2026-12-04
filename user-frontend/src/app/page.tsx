import Link from "next/link";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";
import { HomeRail } from "@/components/home/HomeRail";
import { HomeCategorySlider, HomeMarquee, Reveal } from "@/components/home/HomeMotion";
import "@/components/home/home.css";

export const revalidate = 120;

const TILES_NEW = [
  {
    title: "All-Pro Nitro Elite 2",
    subtitle: "Next-level control",
    href: "/shop?category=shoes",
    image: "/home/new-nitro.jpg",
  },
  {
    title: "Homura",
    subtitle: "Engineered to evolve",
    href: "/shop?category=shoes",
    image: "/home/new-homura.jpg",
  },
  {
    title: "Fall Shop",
    subtitle: "A new season begins",
    href: "/lifestyle",
    image: "/home/new-fall.jpg",
  },
  {
    title: "The Classics Club",
    subtitle: "Enter for icon status",
    href: "/lifestyle",
    image: "/home/new-classics.jpg",
  },
];

const TILES_LIFESTYLE = [
  {
    title: "Speedcat",
    href: "/shop?category=shoes",
    image: "/home/life-speedcat.jpg",
  },
  {
    title: "Best Sellers",
    href: "/shop",
    image: "/home/life-bestsellers.jpg",
  },
  {
    title: "Suede",
    href: "/lifestyle",
    image: "/home/life-suede.jpg",
  },
];

const TILES_PERFORMANCE = [
  {
    title: "Deviate Pure",
    href: "/sport",
    image: "/home/perf-deviate.jpg",
  },
  {
    title: "Studio Pack",
    href: "/sport",
    image: "/home/perf-studio.jpg",
  },
  {
    title: "The Eclipse Pack",
    href: "/sport",
    image: "/home/perf-eclipse.jpg",
  },
];

function Tile({
  title,
  subtitle,
  href,
  image,
}: {
  title: string;
  subtitle?: string;
  href: string;
  image: string;
}) {
  return (
    <Link href={href} prefetch className="home-tile">
      <div className="home-tile-media">
        <img src={image} alt={title} />
      </div>
      <h3>{title}</h3>
      {subtitle ? <p>{subtitle}</p> : <p>&nbsp;</p>}
      <span className="home-btn">Shop now</span>
    </Link>
  );
}

export default async function HomePage() {
  const products = await api.products({ category: "shoes" }).catch(() => [] as Product[]);
  const rail = products.slice(0, 12);

  return (
    <div>
      <div className="home-sale">
        <strong>Up to 50% off sale</strong>
        <div className="home-sale-links">
          <Link href="/sale">Shop now</Link>
          <Link href="/sale">See details</Link>
        </div>
      </div>

      <HomeMarquee />

      <section className="home-hero">
        <video
          src="/videos/tvc.mp4"
          poster="/home/hero-suede.jpg"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-label="VANNA campaign"
        />
        <div className="home-hero-caption">
          <h1>
            Ready to <em>move</em>
            <br />
            to the <em>next level</em>?
          </h1>
        </div>
      </section>

      <section className="home-copy">
        <Reveal>
          <h2>
            Never not <em>suede</em>
          </h2>
          <p>Suede forever</p>
          <div className="home-actions">
            <Link href="/shop?gender=MEN" prefetch className="home-btn">
              Shop men
            </Link>
            <Link href="/shop?gender=WOMEN" prefetch className="home-btn">
              Shop women
            </Link>
            <Link href="/shop?gender=KIDS" prefetch className="home-btn">
              Shop kids
            </Link>
          </div>
        </Reveal>
      </section>

      <HomeCategorySlider />

      <HomeRail products={rail} />

      <section className="home-campaign">
        <img src="/home/campaign-soccer.jpg" alt="VANNA Unscripted Pack soccer cleats" />
        <div className="home-campaign-copy">
          <Reveal>
            <h2>
              Off <em>script</em>.
              <br />
              On <em>fire</em>.
            </h2>
            <p>The unscripted pack</p>
            <div className="home-actions">
              <Link href="/shop?category=shoes" prefetch className="home-btn light">
                Shop cleats
              </Link>
              <Link href="/sport" prefetch className="home-btn light">
                Shop soccer
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="home-section">
        <Reveal>
          <h2>New & featured</h2>
        </Reveal>
        <div className="home-grid-4">
          {TILES_NEW.map((tile, index) => (
            <Reveal key={tile.title} delay={index * 80}>
              <Tile {...tile} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="home-section">
        <Reveal>
          <h2>Lifestyle favorites</h2>
        </Reveal>
        <div className="home-grid-3">
          {TILES_LIFESTYLE.map((tile, index) => (
            <Reveal key={tile.title} delay={index * 80}>
              <Tile {...tile} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="home-section" style={{ paddingBottom: 72 }}>
        <Reveal>
          <h2>Performance favorites</h2>
        </Reveal>
        <div className="home-grid-3">
          {TILES_PERFORMANCE.map((tile, index) => (
            <Reveal key={tile.title} delay={index * 80}>
              <Tile {...tile} />
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
