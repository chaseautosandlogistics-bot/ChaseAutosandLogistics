import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Car, ShieldCheck, Truck } from "lucide-react";
import { SITE } from "@/lib/constants";
import { ToastProvider } from "@/components/providers/ToastProvider";

export const metadata: Metadata = {
  title: "Account",
  description:
    "Sign in or create your Chase Autos and Logistics account to buy and preorder imported vehicles and electronics.",
};

const benefits = [
  {
    icon: ShieldCheck,
    title: "Secure by design",
    text: "Bank-grade encryption and Paystack-protected payments on every order.",
  },
  {
    icon: BadgeCheck,
    title: "Verified inventory",
    text: "Every vehicle and gadget is inspected and authenticated before listing.",
  },
  {
    icon: Truck,
    title: "Nationwide delivery",
    text: "Tracked delivery to your doorstep across Nigeria, with after-sales support.",
  },
];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ToastProvider>
      <div className="min-h-screen lg:grid lg:grid-cols-2">
        <aside className="relative overflow-hidden bg-navy px-6 py-7 text-white sm:px-10 lg:flex lg:flex-col lg:justify-between lg:px-12 lg:py-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-red/20 blur-3xl lg:h-96 lg:w-96"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 hidden h-72 w-72 rounded-full bg-navy-500/30 blur-3xl lg:block"
          />

          <div className="relative">
            <Link href="/" className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-red text-white shadow-strong">
                <Car className="h-6 w-6" />
              </span>
              <span className="leading-tight">
                <span className="block font-display text-xl font-bold text-white">
                  {SITE.name}
                </span>
                <span className="block text-[11px] font-semibold uppercase tracking-widest text-brand-red">
                  {SITE.slogan}
                </span>
              </span>
            </Link>
          </div>

          <div className="relative mt-10 hidden lg:block">
            <h2 className="font-display text-3xl font-bold leading-tight text-white xl:text-4xl">
              Nigeria&apos;s trusted home for imported cars and premium
              electronics.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-navy-200">
              Join thousands of customers who buy, preorder and track their
              vehicles and devices with total confidence.
            </p>

            <ul className="mt-10 space-y-6">
              {benefits.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-white">
                      {title}
                    </span>
                    <span className="mt-0.5 block text-sm leading-relaxed text-navy-300">
                      {text}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <p className="relative mt-8 hidden text-xs text-navy-400 lg:block">
            © {new Date().getFullYear()} {SITE.name}. Secure payments powered by
            Paystack · NGN
          </p>
        </aside>

        <main className="flex min-h-screen items-center justify-center px-4 py-12 sm:px-6 lg:min-h-0 lg:py-16">
          {children}
        </main>
      </div>
    </ToastProvider>
  );
}
