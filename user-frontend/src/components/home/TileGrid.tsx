import Link from "next/link";

export type Tile = {
  title: string;
  subtitle?: string;
  href: string;
  image: string;
};

export function TileGrid({ heading, tiles }: { heading?: string; tiles: Tile[] }) {
  return (
    <section className="px-3 py-10 md:px-6">
      {heading && (
        <h2 className="mb-4 px-1 text-left font-display text-xl font-extrabold uppercase tracking-wide md:text-2xl">
          {heading}
        </h2>
      )}
      <div className={`grid gap-3 ${tiles.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2 lg:grid-cols-4"}`}>
        {tiles.map((tile) => (
          <article key={tile.title} className="group relative overflow-hidden bg-neutral-100">
            <div className="relative aspect-square">
              <div
                className="absolute inset-0 bg-cover bg-center transition duration-500 group-hover:scale-105"
                style={{ backgroundImage: `url(${tile.image})` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            </div>
            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
              <h3 className="font-display text-2xl font-extrabold uppercase">{tile.title}</h3>
              {tile.subtitle && <p className="mt-1 text-sm uppercase">{tile.subtitle}</p>}
              <Link href={tile.href} className="mt-3 inline-block text-sm font-bold uppercase underline underline-offset-4">
                Shop now
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
