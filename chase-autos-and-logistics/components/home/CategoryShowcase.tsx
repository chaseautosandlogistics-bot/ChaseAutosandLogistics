import Link from "next/link";
import { ArrowRight, Car, Cpu, type LucideIcon } from "lucide-react";
import { CAR_CATEGORIES, ELECTRONICS_CATEGORIES } from "@/lib/constants";

export function CategoryShowcase() {
  return (
    <section className="container-page py-16 lg:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-red">
          Shop by category
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
          Two stores. Endless upgrades.
        </h2>
        <p className="mt-3 text-navy-500">
          Explore imported vehicles and premium electronics curated for modern
          living.
        </p>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        <CategoryTile
          href="/cars"
          icon={Car}
          title="Vehicles"
          description="Smart cars, EVs, luxury automobiles, SUVs and imported rides."
          accent="from-navy-800 via-navy-900 to-navy-950"
        />
        <CategoryTile
          href="/electronics"
          icon={Cpu}
          title="Electronics"
          description="Laptops, smartphones, smartwatches, gaming and smart home devices."
          accent="from-brand-red via-brand-redDark to-navy-900"
        />
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <CategoryGroup
          title="Vehicle categories"
          base="/cars"
          items={[...CAR_CATEGORIES]}
        />
        <CategoryGroup
          title="Electronics categories"
          base="/electronics"
          items={[...ELECTRONICS_CATEGORIES]}
        />
      </div>
    </section>
  );
}

function CategoryTile({
  href,
  icon: Icon,
  title,
  description,
  accent,
}: {
  href: string;
  icon: LucideIcon;
  title: string;
  description: string;
  accent: string;
}) {
  return (
    <Link
      href={href}
      className={`group relative overflow-hidden rounded-3xl bg-gradient-to-br ${accent} p-8 text-white shadow-card transition hover:-translate-y-1 hover:shadow-strong`}
    >
      <div className="pointer-events-none absolute -right-2 -top-2 opacity-15">
        <Icon className="h-32 w-32" />
      </div>
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-inset ring-white/20">
        <Icon className="h-6 w-6" />
      </span>
      <h3 className="mt-6 font-display text-2xl font-bold text-white">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-white/80">{description}</p>
      <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold">
        Browse {title}
        <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
      </span>
    </Link>
  );
}

function CategoryGroup({
  title,
  base,
  items,
}: {
  title: string;
  base: string;
  items: string[];
}) {
  return (
    <div>
      <h3 className="font-display text-lg font-semibold text-navy-900">
        {title}
      </h3>
      <div className="mt-4 flex flex-wrap gap-2">
        {items.map((name) => (
          <Link
            key={name}
            href={`${base}?category=${encodeURIComponent(name)}`}
            className="rounded-full border border-navy-200 bg-white px-4 py-2 text-sm font-medium text-navy-700 transition hover:border-navy-900 hover:bg-navy-50"
          >
            {name}
          </Link>
        ))}
      </div>
    </div>
  );
}
