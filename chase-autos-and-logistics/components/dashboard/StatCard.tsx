import Link from "next/link";
import { cn } from "@/lib/utils";

type Tone = "navy" | "red" | "emerald" | "amber" | "blue";

const TONES: Record<Tone, string> = {
  navy: "bg-navy text-white",
  red: "bg-brand-red text-white",
  emerald: "bg-emerald-600 text-white",
  amber: "bg-amber-500 text-white",
  blue: "bg-blue-600 text-white",
};

export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  href,
  tone = "navy",
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
  hint?: string;
  href?: string;
  tone?: Tone;
}) {
  const body = (
    <div className="card flex h-full items-start gap-4 p-5 transition hover:shadow-card">
      <span
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
          TONES[tone]
        )}
      >
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-navy-400">
          {label}
        </p>
        <p className="mt-1 truncate text-2xl font-bold text-navy-900">{value}</p>
        {hint && <p className="mt-1 text-xs text-navy-400">{hint}</p>}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full">
        {body}
      </Link>
    );
  }

  return body;
}
