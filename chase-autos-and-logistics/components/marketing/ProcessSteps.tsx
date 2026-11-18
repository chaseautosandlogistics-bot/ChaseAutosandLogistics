import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ProcessStep {
  icon: LucideIcon;
  title: string;
  description: string;
}

/** Numbered "how it works" process. Server-rendered. */
export function ProcessSteps({
  steps,
  className,
}: {
  steps: ProcessStep[];
  className?: string;
}) {
  return (
    <ol
      className={cn(
        "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4",
        className
      )}
    >
      {steps.map(({ icon: Icon, title, description }, index) => (
        <li key={title} className="relative">
          <div className="card h-full p-6">
            <div className="flex items-center justify-between">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-red/10 text-brand-red">
                <Icon className="h-6 w-6" />
              </span>
              <span className="font-display text-2xl font-bold text-navy-100">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <h3 className="mt-5 text-base font-semibold text-navy-900">
              {title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-navy-500">
              {description}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
