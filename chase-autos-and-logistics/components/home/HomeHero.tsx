import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Car,
  CreditCard,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";

const TRUST_BADGES = [
  { icon: ShieldCheck, label: "Verified Imports" },
  { icon: CreditCard, label: "Secure Paystack Payments" },
  { icon: Truck, label: "Nationwide Delivery" },
];

export function HomeHero({ image }: { image?: string }) {
  return (
    <section className="relative overflow-hidden bg-navy-900">
      <div className="absolute inset-0 bg-gradient-to-br from-navy-900 via-navy-800 to-navy-950" />
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-red/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 left-1/4 h-80 w-80 rounded-full bg-navy-500/30 blur-3xl" />

      <div className="container-page relative grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
        <div className="animate-fade-in">
          <span className="badge bg-white/10 text-white ring-1 ring-inset ring-white/20">
            <BadgeCheck className="h-3.5 w-3.5 text-brand-red" />
            Premium imports marketplace
          </span>

          <h1 className="mt-5 font-display text-4xl font-bold leading-[1.05] text-white sm:text-5xl lg:text-6xl">
            Drive Smart.
            <br />
            <span className="text-brand-red">Live Better.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-navy-200 sm:text-lg">
            Imported vehicles, smart cars, EVs and premium electronics — verified,
            warrantied and delivered nationwide with secure Paystack payments and
            flexible preorders.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/cars" className="btn-primary">
              Browse Cars <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/electronics"
              className="btn-outline !border-white/25 !bg-white/5 !text-white hover:!border-white/40 hover:!bg-white/10"
            >
              Shop Electronics
            </Link>
          </div>

          <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3">
            {TRUST_BADGES.map(({ icon: Icon, label }) => (
              <span
                key={label}
                className="flex items-center gap-2 text-sm font-medium text-navy-200"
              >
                <Icon className="h-4 w-4 text-brand-red" />
                {label}
              </span>
            ))}
          </div>
        </div>

        <div className="relative animate-fade-in">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-strong">
            {image ? (
              <SafeImage
                src={image}
                alt="Featured vehicle"
                priority
                className="h-full w-full"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-navy-700 via-navy-800 to-navy-950">
                <div className="text-center">
                  <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-white/10 text-white ring-1 ring-inset ring-white/20">
                    <Car className="h-12 w-12 text-brand-red" />
                  </span>
                  <p className="mt-5 font-display text-lg font-semibold text-white">
                    Premium Imports
                  </p>
                  <p className="text-sm text-navy-300">Cars · EVs · Electronics</p>
                </div>
              </div>
            )}
          </div>

          <div className="absolute -bottom-5 left-4 right-4 flex items-center gap-3 rounded-2xl bg-white p-4 shadow-strong sm:left-6 sm:right-auto sm:w-72">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-900">
              <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
            </span>
            <div>
              <p className="text-sm font-semibold text-navy-900">
                4.9 / 5 rating
              </p>
              <p className="text-xs text-navy-400">
                From 2,400+ happy customers
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
