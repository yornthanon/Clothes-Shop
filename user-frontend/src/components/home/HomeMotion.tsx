"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`home-reveal ${on ? "is-in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

const MARQUEE = "From the track to the street — VANNA sportswear";

export function HomeMarquee() {
  const items = Array.from({ length: 10 }, (_, i) => i);
  return (
    <div className="home-marquee" aria-hidden="true">
      <div className="home-marquee-track">
        {items.map((i) => (
          <span key={i}>
            {MARQUEE}
            <span className="home-marquee-dot">●</span>
          </span>
        ))}
      </div>
    </div>
  );
}

const CATEGORIES = [
  { title: "Women", href: "/shop?gender=WOMEN" },
  { title: "Men", href: "/shop?gender=MEN" },
  { title: "Kids", href: "/shop?gender=KIDS" },
  { title: "Shoes", href: "/shop?category=shoes" },
  { title: "Lifestyle", href: "/lifestyle" },
  { title: "Sport", href: "/sport" },
  { title: "Sale", href: "/sale" },
];

export function HomeCategorySlider({ compact = false }: { compact?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const paused = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const tick = () => {
      if (!paused.current) {
        if (el.scrollLeft >= el.scrollWidth / 2) el.scrollLeft = 0;
        else el.scrollLeft += 0.45;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const pause = () => {
      paused.current = true;
    };
    const play = () => {
      paused.current = false;
    };
    el.addEventListener("pointerenter", pause);
    el.addEventListener("pointerleave", play);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointerenter", pause);
      el.removeEventListener("pointerleave", play);
    };
  }, []);

  const loop = [...CATEGORIES, ...CATEGORIES];

  return (
    <section className={`home-cats ${compact ? "is-compact" : ""}`}>
      {compact ? null : (
        <Reveal>
          <p className="home-cats-kicker">Categories</p>
        </Reveal>
      )}
      <div className="home-cats-rail" ref={ref}>
        {loop.map((cat, index) => (
          <Link key={`${cat.title}-${index}`} href={cat.href} prefetch className="home-cats-card">
            <span>{cat.title}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
