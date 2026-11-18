import { cn } from "@/lib/utils";

export function StatCard({
  title,
  value,
  icon: Icon,
  hint,
  tone = "navy",
}: {
  title: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  hint?: string;
  tone?: "navy" | "red" | "emerald" | "amber" | "violet" | "blue";
}) {
  const tones: Record<string, string> = {
    navy: "bg-navy-50 text-navy-700",
    red: "bg-red-50 text-brand-red",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    violet: "bg-violet-50 text-violet-600",
    blue: "bg-blue-50 text-blue-600",
  };

  return (
    <div className="card flex items-start justify-between gap-4 p-5">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-navy-400">
          {title}
        </p>
        <p className="mt-2 truncate font-display text-2xl font-bold text-navy-900">
          {value}
        </p>
        {hint && <p className="mt-1 text-xs text-navy-400">{hint}</p>}
      </div>
      <span
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
          tones[tone]
        )}
      >
        <Icon className="h-5 w-5" />
      </span>
    </div>
  );
}
