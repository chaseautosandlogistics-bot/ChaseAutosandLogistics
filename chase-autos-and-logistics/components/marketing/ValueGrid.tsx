import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ValueItem {
  icon: LucideIcon;
  title: string;
  description: string;
}

/** Grid of icon cards used for core values and reasons to choose us. */
export function ValueGrid({
  values,
  columns = 3,
  className,
}: {
  values: ValueItem[];
  columns?: 2 | 3 | 4;
  className?: string;
}) {
  const columnsClass: Record<2 | 3 | 4, string> = {
    2: "sm:grid-cols-2",
    3: "sm:grid-cols-2 lg:grid-cols-3",
    4: "sm:grid-cols-2 lg:grid-cols-4",
  };

  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-6",
        columnsClass[columns],
        className
      )}
    >
      {values.map(({ icon: Icon, title, description }) => (
        <div
          key={title}
          className="card h-full p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-card"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-white">
            <Icon className="h-6 w-6" />
          </span>
          <h3 className="mt-5 text-lg font-semibold text-navy-900">{title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-navy-500">
            {description}
          </p>
        </div>
      ))}
    </div>
  );
}
