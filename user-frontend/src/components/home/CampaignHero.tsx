import Link from "next/link";

type Props = {
  image: string;
  kicker?: string;
  title: string;
  subtitle?: string;
  actions: { label: string; href: string }[];
  tall?: boolean;
  overlay?: "dark" | "light";
};

export function CampaignHero({
  image,
  kicker,
  title,
  subtitle,
  actions,
  tall = true,
  overlay = "dark",
}: Props) {
  return (
    <section className={`relative overflow-hidden bg-black text-white ${tall ? "min-h-[78vh]" : "min-h-[56vh]"}`}>
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${image})` }}
      />
      <div
        className={`absolute inset-0 ${
          overlay === "dark" ? "bg-gradient-to-t from-black/75 via-black/25 to-transparent" : "bg-white/10"
        }`}
      />
      <div className={`relative mx-auto flex max-w-[1440px] flex-col justify-end px-4 py-12 md:px-10 md:py-16 ${tall ? "min-h-[78vh]" : "min-h-[56vh]"}`}>
        {kicker && <p className="text-sm font-bold uppercase tracking-[0.2em]">{kicker}</p>}
        <h1 className="mt-2 font-display text-5xl font-extrabold uppercase leading-[0.9] md:text-7xl lg:text-8xl">
          {title}
        </h1>
        {subtitle && <p className="mt-3 max-w-xl text-lg md:text-xl">{subtitle}</p>}
        <div className="mt-5 flex flex-wrap gap-2">
          {actions.map((action) => (
            <Link
              key={action.label}
              href={action.href}
              className="bg-white px-4 py-2 text-[13px] font-bold uppercase tracking-wide text-black hover:bg-neutral-200"
            >
              {action.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
