import {
  BadgeCheck,
  CalendarClock,
  Check,
  CreditCard,
  FileSearch,
  Headphones,
  KeyRound,
  Minus,
  ShieldCheck,
  Tag,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Rating } from "@/components/ui/Feedback";
import { PageHero } from "@/components/marketing/PageHero";
import { ValueGrid } from "@/components/marketing/ValueGrid";
import { ProcessSteps } from "@/components/marketing/ProcessSteps";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildMetadata, breadcrumbJsonLd } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Why Choose Us",
  description:
    "Discover why customers trust Chase Autos and Logistics: verified inventory, transparent pricing, secure Paystack payments, nationwide delivery and after-sales support.",
  path: "/why-us",
  keywords: [
    "why choose Chase Autos",
    "trusted car marketplace Nigeria",
    "secure car payments Nigeria",
    "nationwide vehicle delivery",
  ],
});

const REASONS = [
  {
    icon: BadgeCheck,
    title: "Verified & inspected inventory",
    description:
      "Every vehicle and device is inspected, authenticated and documented before it appears in our catalog.",
  },
  {
    icon: Tag,
    title: "Transparent pricing",
    description:
      "Clear, all-in prices with no hidden charges — see exactly what you pay before you commit.",
  },
  {
    icon: CreditCard,
    title: "Secure Paystack payments",
    description:
      "Pay confidently through Paystack's encrypted checkout, with instant receipts and status tracking.",
  },
  {
    icon: Truck,
    title: "Nationwide delivery",
    description:
      "Tracked delivery to all 36 states, with careful handling from our warehouse to your door.",
  },
  {
    icon: Headphones,
    title: "After-sales support",
    description:
      "A responsive support team and ticketing system stand behind every purchase, long after delivery.",
  },
  {
    icon: CalendarClock,
    title: "Flexible preorders",
    description:
      "Reserve in-demand vehicles and gadgets with a small deposit and pay the balance at your pace.",
  },
];

const STEPS = [
  {
    icon: FileSearch,
    title: "Browse & choose",
    description:
      "Explore verified vehicles and electronics, compare specs and save your favourites.",
  },
  {
    icon: CreditCard,
    title: "Pay securely",
    description:
      "Check out with Paystack — pay in full or place a flexible preorder deposit.",
  },
  {
    icon: BadgeCheck,
    title: "We prepare & inspect",
    description:
      "Our team finalises documentation, completes a final inspection and schedules delivery.",
  },
  {
    icon: KeyRound,
    title: "Receive & enjoy",
    description:
      "Track delivery in real time and receive your order, backed by dedicated after-sales support.",
  },
];

const COMPARISON = [
  { feature: "Verified & inspected inventory", chase: true, others: false },
  { feature: "Transparent, all-in pricing", chase: true, others: false },
  { feature: "Secure Paystack checkout", chase: true, others: false },
  { feature: "Nationwide tracked delivery", chase: true, others: true },
  { feature: "Flexible preorder deposits", chase: true, others: false },
  { feature: "Dedicated after-sales support", chase: true, others: false },
  { feature: "Real-time order tracking", chase: true, others: false },
];

const TESTIMONIALS = [
  {
    name: "Adaeze N.",
    location: "Lagos",
    rating: 5,
    quote:
      "My car arrived exactly as described, spotless and fully documented. The preorder process was smooth and the tracking kept me calm throughout.",
  },
  {
    name: "Emeka O.",
    location: "Abuja",
    rating: 5,
    quote:
      "Ordered a laptop and a smartwatch. Both were genuine, sealed and delivered in two days. Support answered every question within minutes.",
  },
  {
    name: "Fatima S.",
    location: "Kano",
    rating: 4,
    quote:
      "Transparent pricing made the decision easy — no last-minute surprises. Delivery to Kano was faster than I expected.",
  },
];

export default function WhyUsPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", url: "/" },
          { name: "Why Choose Us", url: "/why-us" },
        ])}
      />
      <PageHero
        eyebrow="Why Chase Autos and Logistics"
        title="Premium inventory, honest service, zero guesswork"
        description="We built Chase Autos and Logistics around the things that matter most when buying a vehicle or electronics online — verified quality, clear pricing, secure payments and dependable delivery."
      >
        <div className="flex flex-wrap gap-3">
          <Button href="/cars" size="lg">
            Explore inventory
          </Button>
          <Button href="/support" variant="outline" size="lg">
            Talk to support
          </Button>
        </div>
      </PageHero>

      {/* Reasons */}
      <section className="py-16 sm:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <span className="badge bg-navy-50 text-navy-700">
              Reasons to choose us
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
              Everything you need to buy with confidence
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-navy-500 sm:text-base">
              From the first click to after-sales care, we remove the friction
              and risk from premium buying.
            </p>
          </div>

          <ValueGrid values={REASONS} columns={3} className="mt-12" />
        </div>
      </section>

      {/* How it works */}
      <section className="bg-navy-50 py-16 sm:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <span className="badge bg-white text-navy-700">How it works</span>
            <h2 className="mt-4 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
              Buying made simple in four steps
            </h2>
          </div>

          <ProcessSteps steps={STEPS} className="mt-12" />
        </div>
      </section>

      {/* Warranty & guarantee */}
      <section className="py-16 sm:py-20">
        <div className="container-page grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="badge bg-navy-50 text-navy-700">
              Warranty & guarantee
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
              Backed by our service guarantee
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-navy-600 sm:text-base">
              We stand firmly behind everything we sell. If something isn&apos;t
              right, we make it right — quickly and without excuses.
            </p>

            <ul className="mt-8 space-y-4">
              {[
                "Documented inspection on every vehicle and device before dispatch",
                "Manufacturer warranty on applicable electronics, plus our service promise",
                "Secure returns and resolution support within the stated window",
                "Dedicated after-sales team reachable by call, email and support tickets",
              ].map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-sm leading-relaxed text-navy-700">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-navy p-8 text-white shadow-strong sm:p-10">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-red text-white">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <h3 className="mt-6 font-display text-2xl font-bold text-white">
              Our promise
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-navy-200">
              Authentic products, accurate descriptions and a team that stays
              accountable from purchase through to after-sales care.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-6 border-t border-white/10 pt-6">
              <div>
                <p className="font-display text-2xl font-bold text-white">
                  100%
                </p>
                <p className="mt-1 text-xs text-navy-300">
                  Verified inventory
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-white">
                  24/7
                </p>
                <p className="mt-1 text-xs text-navy-300">
                  Support coverage
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Comparison */}
      <section className="bg-navy-50 py-16 sm:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <span className="badge bg-white text-navy-700">The difference</span>
            <h2 className="mt-4 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
              Chase Autos and Logistics vs typical dealers
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-navy-500 sm:text-base">
              See why customers choose a premium, transparent marketplace over
              the usual runaround.
            </p>
          </div>

          <div className="table-wrap mx-auto mt-12 max-w-3xl">
            <table className="table">
              <thead>
                <tr>
                  <th>What you get</th>
                  <th className="text-center">Chase Autos and Logistics</th>
                  <th className="text-center">Typical dealers</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((row) => (
                  <tr key={row.feature}>
                    <td className="font-medium">{row.feature}</td>
                    <td className="text-center">
                      <ComparisonIcon included={row.chase} label="Included" />
                    </td>
                    <td className="text-center">
                      <ComparisonIcon
                        included={row.others}
                        label="Not included"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 sm:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <span className="badge bg-navy-50 text-navy-700">Testimonials</span>
            <h2 className="mt-4 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
              Loved by customers nationwide
            </h2>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {TESTIMONIALS.map((testimonial) => (
              <figure key={testimonial.name} className="card h-full p-6">
                <Rating value={testimonial.rating} size="md" />
                <blockquote className="mt-4 text-sm leading-relaxed text-navy-600">
                  &ldquo;{testimonial.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-navy-100 pt-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy text-sm font-semibold text-white">
                    {testimonial.name.charAt(0)}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-navy-900">
                      {testimonial.name}
                    </span>
                    <span className="block text-xs text-navy-400">
                      {testimonial.location}
                    </span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="pb-16 sm:pb-20">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-2xl bg-navy px-8 py-12 text-center shadow-strong sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-brand-red/20 blur-3xl"
            />
            <div className="relative">
              <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
                Experience the Chase Autos and Logistics difference
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-navy-200 sm:text-base">
                Browse verified inventory or create an account to preorder, save
                favourites and track your orders with total peace of mind.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Button href="/cars" size="lg">
                  Browse cars
                </Button>
                <Button href="/electronics" variant="outline" size="lg">
                  Browse electronics
                </Button>
                <Button href="/register" variant="ghost" size="lg" className="text-white hover:bg-white/10">
                  Create account
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function ComparisonIcon({
  included,
  label,
}: {
  included: boolean;
  label: string;
}) {
  if (included) {
    return (
      <span
        className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"
        aria-label={label}
        title={label}
      >
        <Check className="h-4 w-4" />
      </span>
    );
  }
  return (
    <span
      className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-navy-100 text-navy-400"
      aria-label={label}
      title={label}
    >
      <Minus className="h-4 w-4" />
    </span>
  );
}
