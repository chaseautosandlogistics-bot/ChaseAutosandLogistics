import Link from "next/link";
import { ArrowRight, UserPlus } from "lucide-react";

export function CtaBand() {
  return (
    <section className="container-page py-16 lg:py-20">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-950 px-8 py-14 text-center shadow-strong sm:px-16">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand-red/20 blur-3xl" />
        <div className="relative mx-auto max-w-2xl">
          <span className="badge bg-white/10 text-white ring-1 ring-inset ring-white/20">
            <UserPlus className="h-3.5 w-3.5 text-brand-red" /> Join Chase Autos and Logistics
          </span>
          <h2 className="mt-5 font-display text-3xl font-bold text-white sm:text-4xl">
            Ready to drive smart and live better?
          </h2>
          <p className="mt-4 text-navy-200">
            Create a free account to save favourites, track orders and reserve
            your next vehicle or gadget with a flexible preorder.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/cars" className="btn-primary">
              Shop Vehicles <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/register"
              className="btn-outline !border-white/25 !bg-white/5 !text-white hover:!border-white/40 hover:!bg-white/10"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
