import {
  BadgeCheck,
  CreditCard,
  Headphones,
  ShieldCheck,
  Sparkles,
  Truck,
  type LucideIcon,
} from "lucide-react";

const FEATURES: {
  icon: LucideIcon;
  title: string;
  description: string;
}[] = [
  {
    icon: ShieldCheck,
    title: "Verified & Inspected",
    description:
      "Every vehicle and device is vetted, inspected and quality-assured before listing.",
  },
  {
    icon: Truck,
    title: "Nationwide Delivery",
    description:
      "Doorstep delivery across Nigeria with real-time shipment tracking.",
  },
  {
    icon: BadgeCheck,
    title: "Warranty Backed",
    description:
      "Up to 12 months warranty on vehicles and electronics for peace of mind.",
  },
  {
    icon: CreditCard,
    title: "Secure Payments",
    description:
      "Paystack-powered payments with cards, transfers and flexible preorders.",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    description:
      "A dedicated support team ready to help before and after your purchase.",
  },
  {
    icon: Sparkles,
    title: "Curated Selection",
    description:
      "Handpicked imports, EVs and premium gadgets updated with every drop.",
  },
];

export function WhyChooseUs() {
  return (
    <section className="container-page py-16 lg:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-red">
          Why Chase Autos and Logistics
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
          Why choose Chase Autos and Logistics
        </h2>
        <p className="mt-3 text-navy-500">
          A premium buying experience built on trust, speed and genuine value.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="card p-6 transition hover:-translate-y-1 hover:shadow-card"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-50 text-navy-900">
              <Icon className="h-6 w-6" />
            </span>
            <h3 className="mt-5 font-display text-lg font-semibold text-navy-900">
              {title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-navy-500">
              {description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
