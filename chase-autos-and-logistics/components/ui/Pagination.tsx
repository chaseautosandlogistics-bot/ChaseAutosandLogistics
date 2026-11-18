import Link from "next/link";
import { ChevronLeft, ChevronRight, PackageOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export function Pagination({
  page,
  pages,
  buildHref,
}: {
  page: number;
  pages: number;
  buildHref: (page: number) => string;
}) {
  if (pages <= 1) return null;

  const windowSize = 2;
  const start = Math.max(1, page - windowSize);
  const end = Math.min(pages, page + windowSize);
  const numbers: number[] = [];
  for (let i = start; i <= end; i += 1) numbers.push(i);

  return (
    <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
      <Link
        href={buildHref(Math.max(1, page - 1))}
        aria-disabled={page === 1}
        className={cn(
          "flex h-10 items-center gap-1 rounded-xl border border-navy-200 px-3 text-sm font-medium text-navy-700 transition hover:border-navy-900",
          page === 1 && "pointer-events-none opacity-40"
        )}
      >
        <ChevronLeft className="h-4 w-4" /> Prev
      </Link>

      {start > 1 && (
        <>
          <PageLink page={1} current={page} buildHref={buildHref} />
          {start > 2 && <span className="px-1 text-navy-300">…</span>}
        </>
      )}

      {numbers.map((n) => (
        <PageLink key={n} page={n} current={page} buildHref={buildHref} />
      ))}

      {end < pages && (
        <>
          {end < pages - 1 && <span className="px-1 text-navy-300">…</span>}
          <PageLink page={pages} current={page} buildHref={buildHref} />
        </>
      )}

      <Link
        href={buildHref(Math.min(pages, page + 1))}
        aria-disabled={page === pages}
        className={cn(
          "flex h-10 items-center gap-1 rounded-xl border border-navy-200 px-3 text-sm font-medium text-navy-700 transition hover:border-navy-900",
          page === pages && "pointer-events-none opacity-40"
        )}
      >
        Next <ChevronRight className="h-4 w-4" />
      </Link>
    </nav>
  );
}

function PageLink({
  page,
  current,
  buildHref,
}: {
  page: number;
  current: number;
  buildHref: (page: number) => string;
}) {
  const active = page === current;
  return (
    <Link
      href={buildHref(page)}
      className={cn(
        "flex h-10 min-w-10 items-center justify-center rounded-xl border text-sm font-semibold transition",
        active
          ? "border-navy bg-navy text-white"
          : "border-navy-200 text-navy-700 hover:border-navy-900"
      )}
    >
      {page}
    </Link>
  );
}

export function EmptyState({
  title,
  message,
  action,
  icon: Icon = PackageOpen,
}: {
  title: string;
  message?: string;
  action?: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-navy-200 bg-navy-50/50 px-6 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-soft">
        <Icon className="h-6 w-6 text-navy-400" />
      </div>
      <h3 className="text-lg font-semibold text-navy-900">{title}</h3>
      {message && <p className="mt-1 max-w-md text-sm text-navy-500">{message}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
