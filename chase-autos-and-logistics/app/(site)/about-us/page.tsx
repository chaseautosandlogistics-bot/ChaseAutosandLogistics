import Link from "next/link";
import {
  Award,
  BadgeCheck,
  Car,
  Eye,
  HeartHandshake,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Target,
  Truck,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PageHero } from "@/components/marketing/PageHero";
import { StatGrid } from "@/components/marketing/StatGrid";
import { ValueGrid } from "@/components/marketing/ValueGrid";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { getSettingsSafe } from "@/lib/queries";
import { initials } from "@/lib/utils";

export const metadata = buildMetadata({
  title: "About Us",
  description:
    "Learn about Chase Autos and Logistics — Nigeria's trusted marketplace for imported vehicles, smart cars, EVs and premium electronics.",
  path: "/about-us",
  keywords: [
    "about Chase Autos and Logistics",
    "trusted car dealer Nigeria",
    "imported vehicles Lagos",
    "premium electronics Nigeria",
  ],
});

const CORE_VALUES = [
  {
    icon: ShieldCheck,
    title: "Integrity first",
    description:
      "Honest pricing, accurate listings and no surprises — what you see is exactly what you get.",
  },
  {
    icon: BadgeCheck,
    title: "Verified quality",
    description:
      "Every vehicle and gadget passes a documented inspection and authentication process before listing.",
  },
  {
    icon: HeartHandshake,
    title: "Customer obsession",
    description:
      "From first enquiry to after-sales care, a dedicated team stands behind every single order.",
  },
  {
    icon: Sparkles,
    title: "Modern by default",
    description:
      "We champion smart cars, EVs and the latest electronics — pairing premium brands with smart financing.",
  },
  {
    icon: Truck,
    title: "Reliable delivery",
    description:
      "Nationwide logistics with real-time tracking so your purchase arrives safely and on schedule.",
  },
  {
    icon: Award,
    title: "Enduring value",
    description:
      "We source durable, high-resale products so your investment keeps paying off long after delivery.",
  },
];

const MILESTONES = [
  {
    year: "2019",
    title: "Chase Autos and Logistics is founded",
    description:
      "Started as a small Lagos-based importer, helping families source reliable foreign-used vehicles.",
  },
  {
    year: "2021",
    title: "Expanded into electronics",
    description:
      "Added laptops, smartphones and smart devices, becoming a one-stop premium marketplace.",
  },
  {
    year: "2023",
    title: "Launched preorders & EV lineup",
    description:
      "Introduced flexible preorders and a dedicated catalog of electric and smart vehicles.",
  },
  {
    year: "2025",
    title: "Digital-first platform",
    description:
      "Rebuilt the experience around secure Paystack payments, verified inventory and nationwide delivery.",
  },
];

const STATS = [
  { value: "5,000+", label: "Happy customers" },
  { value: "3,200+", label: "Vehicles delivered" },
  { value: "36", label: "States covered" },
  { value: "4.8/5", label: "Average rating" },
];

const TEAM = [
  { name: "Charles Okafor", role: "Founder & CEO" },
  { name: "Amaka Bello", role: "Head of Operations" },
  { name: "Tunde Ade", role: "Inventory Lead" },
  { name: "Ngozi Eze", role: "Customer Success" },
  { name: "Ibrahim Musa", role: "Logistics Manager" },
  { name: "Grace Peters", role: "Finance Manager" },
];

export default async function AboutUsPage() {
  const settings = await getSettingsSafe();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", url: "/" },
          { name: "About Us", url: "/about-us" },
        ])}
      />
      <PageHero
        eyebrow="About Chase Autos and Logistics"
        title="Driving Nigeria forward with premium imports and trusted service"
        description="Chase Autos and Logistics is a premium marketplace for imported vehicles, smart cars, EVs, luxury automobiles and quality electronics — built on integrity, verified quality and genuine customer care."
      >
        <div className="flex flex-wrap gap-3">
          <Button href="/cars" size="lg">
            <Car className="h-4 w-4" /> Browse Cars
          </Button>
          <Button href="/register" variant="outline" size="lg">
            Create an account
          </Button>
        </div>
      </PageHero>

      {/* Our story */}
      <section className="py-16 sm:py-20">
        <div className="container-page grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="badge bg-navy-50 text-navy-700">Our story</span>
            <h2 className="mt-4 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
              Built to make premium buying effortless
            </h2>
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-navy-600 sm:text-base">
              <p>
                Chase Autos and Logistics began with a simple frustration: buying a quality
                imported vehicle or premium gadget in Nigeria was slow, opaque
                and full of risk. We set out to change that by combining trusted
                sourcing with a modern, transparent buying experience.
              </p>
              <p>
                Today we help individuals and businesses discover, verify and
                acquire vehicles and electronics with confidence. Every listing
                is inspected, every price is clear, and every delivery is
                tracked — from our showroom to your doorstep.
              </p>
            </div>

            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {[
                "Verified, inspected inventory",
                "Transparent, competitive pricing",
                "Secure Paystack payments",
                "Nationwide tracked delivery",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-sm font-medium text-navy-800"
                >
                  <BadgeCheck className="h-5 w-5 shrink-0 text-brand-red" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-navy p-8 text-white shadow-strong sm:p-10">
            <Car className="h-10 w-10 text-brand-red" />
            <p className="mt-6 font-display text-2xl font-bold leading-snug">
              &ldquo;{settings.slogan}&rdquo;
            </p>
            <p className="mt-4 text-sm leading-relaxed text-navy-200">
              Our promise is simple — a premium marketplace where quality
              inventory, honest pricing and reliable service come standard.
            </p>

            <div className="mt-8 space-y-3 border-t border-white/10 pt-6 text-sm text-navy-200">
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-brand-red" /> {settings.address}
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-brand-red" />{" "}
                {settings.contactPhone}
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-brand-red" />{" "}
                {settings.contactEmail}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & vision */}
      <section className="bg-navy-50 py-16 sm:py-20">
        <div className="container-page">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card h-full p-8">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-red text-white">
                <Target className="h-6 w-6" />
              </span>
              <h2 className="mt-5 font-display text-2xl font-bold text-navy-900">
                Our mission
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-navy-600 sm:text-base">
                To make premium vehicles and electronics accessible to every
                Nigerian through verified inventory, transparent pricing and a
                secure, stress-free buying journey.
              </p>
            </div>

            <div className="card h-full p-8">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-white">
                <Eye className="h-6 w-6" />
              </span>
              <h2 className="mt-5 font-display text-2xl font-bold text-navy-900">
                Our vision
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-navy-600 sm:text-base">
                To become Africa&apos;s most trusted marketplace for smart
                mobility and future-ready technology, setting the standard for
                quality, trust and customer care.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core values */}
      <section className="py-16 sm:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <span className="badge bg-navy-50 text-navy-700">Our values</span>
            <h2 className="mt-4 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
              The principles behind every order
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-navy-500 sm:text-base">
              These core values shape how we source, sell and support — and why
              customers keep coming back.
            </p>
          </div>

          <ValueGrid values={CORE_VALUES} columns={3} className="mt-12" />
        </div>
      </section>

      {/* Milestones */}
      <section className="bg-navy-50 py-16 sm:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <span className="badge bg-white text-navy-700">Milestones</span>
            <h2 className="mt-4 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
              Our journey so far
            </h2>
          </div>

          <ol className="relative mt-12 space-y-8 border-l-2 border-navy-200 pl-8">
            {MILESTONES.map((milestone) => (
              <li key={milestone.year} className="relative">
                <span className="absolute -left-[2.6rem] flex h-8 w-8 items-center justify-center rounded-full bg-brand-red text-[10px] font-bold text-white">
                  {milestone.year.slice(2)}
                </span>
                <div className="card p-6">
                  <p className="text-xs font-semibold uppercase tracking-widest text-brand-red">
                    {milestone.year}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold text-navy-900">
                    {milestone.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-navy-500">
                    {milestone.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Stats band */}
      <section className="bg-navy py-16 sm:py-20">
        <div className="container-page">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
              Trusted at scale
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-navy-300 sm:text-base">
              Numbers that reflect the confidence our customers place in us.
            </p>
          </div>
          <StatGrid stats={STATS} />
        </div>
      </section>

      {/* Team */}
      <section className="py-16 sm:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <span className="badge bg-navy-50 text-navy-700">Our team</span>
            <h2 className="mt-4 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
              People who make it happen
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-navy-500 sm:text-base">
              A dedicated team of specialists in sourcing, operations, finance
              and customer success.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
            {TEAM.map((member) => (
              <div key={member.name} className="text-center">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-navy text-lg font-bold text-white">
                  {initials(member.name)}
                </span>
                <h3 className="mt-3 text-sm font-semibold text-navy-900">
                  {member.name}
                </h3>
                <p className="text-xs text-navy-500">{member.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-16 sm:pb-20">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-2xl bg-navy px-8 py-12 text-center shadow-strong sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-red/20 blur-3xl"
            />
            <div className="relative">
              <Users className="mx-auto h-10 w-10 text-brand-red" />
              <h2 className="mt-5 font-display text-3xl font-bold text-white sm:text-4xl">
                Ready to drive smart?
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-navy-200 sm:text-base">
                Explore our curated inventory of vehicles and electronics, or
                create an account to preorder, save favourites and track every
                order in real time.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Button href="/cars" size="lg">
                  <Car className="h-4 w-4" /> Shop Cars
                </Button>
                <Button href="/register" variant="outline" size="lg">
                  Create account
                </Button>
              </div>
              <p className="mt-6 text-xs text-navy-400">
                Prefer to talk?{" "}
                <Link
                  href="/support"
                  className="font-medium text-navy-200 underline-offset-2 hover:text-white hover:underline"
                >
                  Reach our support team
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
