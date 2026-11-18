import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";

export function Breadcrumbs({
  items,
  className,
}: {
  items: { label: string; href?: string }[];
  className?: string;
}) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn("flex flex-wrap items-center gap-2 text-sm", className)}
    >
      <Link
        href="/"
        className="flex items-center gap-1 text-navy-400 transition hover:text-navy-900"
      >
        <Home className="h-3.5 w-3.5" /> Home
      </Link>
      {items.map((item, index) => (
        <span
          key={`${item.label}-${index}`}
          className="flex items-center gap-2"
        >
          <ChevronRight className="h-3.5 w-3.5 text-navy-300" />
          {item.href ? (
            <Link
              href={item.href}
              className="text-navy-400 transition hover:text-navy-900"
            >
              {item.label}
            </Link>
          ) : (
            <span className="font-medium text-navy-900">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
