import { CreditCard, PackageCheck, Zap, type LucideIcon } from "lucide-react";
import { formatNaira } from "@/lib/utils";

export function PreorderExplainer({
  depositPercent,
  price,
}: {
  depositPercent: number;
  price: number;
}) {
  const percent = depositPercent > 0 ? depositPercent : 30;
  const deposit = Math.round((price * percent) / 100);

  const steps: { icon: LucideIcon; title: string; description: string }[] = [
    {
      icon: Zap,
      title: "Reserve your item",
      description:
        "Choose a quantity and submit your preorder — nothing is charged until you pay the deposit.",
    },
    {
      icon: CreditCard,
      title: `Pay a ${percent}% deposit`,
      description: `Secure your order with a deposit of about ${formatNaira(
        deposit
      )}, paid safely through Paystack.`,
    },
    {
      icon: PackageCheck,
      title: "We deliver",
      description:
        "We confirm your order, arrange nationwide delivery and keep you updated at every step.",
    },
  ];

  return (
    <section className="mt-10 rounded-2xl border border-navy-100 bg-navy-50/60 p-6">
      <h2 className="font-display text-lg font-semibold text-navy-900">
        How preorder works
      </h2>
      <div className="mt-5 grid gap-5 sm:grid-cols-3">
        {steps.map(({ icon: Icon, title, description }, index) => (
          <div key={title} className="flex gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-red shadow-soft">
              <Icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-navy-900">
                {index + 1}. {title}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-navy-500">
                {description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
