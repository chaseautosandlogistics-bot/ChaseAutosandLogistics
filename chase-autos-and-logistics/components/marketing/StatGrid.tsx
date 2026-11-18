import { cn } from "@/lib/utils";

export interface StatItem {
  value: string;
  label: string;
}

/** Responsive band of headline numbers. Server-rendered. */
export function StatGrid({
  stats,
  tone = "navy",
  className,
}: {
  stats: StatItem[];
  tone?: "navy" | "light";
  className?: string;
}) {
  const light = tone === "light";
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4",
        className
      )}
    >
      {stats.map((stat) => (
        <div key={stat.label} className="text-center">
          <p
            className={cn(
              "font-display text-3xl font-bold sm:text-4xl",
              light ? "text-navy-900" : "text-white"
            )}
          >
            {stat.value}
          </p>
          <p
            className={cn(
              "mt-2 text-sm font-medium",
              light ? "text-navy-500" : "text-navy-300"
            )}
          >
            {stat.label}
          </p>
        </div>
      ))}
    </div>
  );
}
