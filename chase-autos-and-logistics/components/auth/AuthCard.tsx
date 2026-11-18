import { cn } from "@/lib/utils";

/**
 * Presentational card used to frame every authentication screen on the right
 * column of the (auth) layout. Purely server-rendered markup.
 */
export function AuthCard({
  title,
  subtitle,
  children,
  footer,
  className,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("w-full max-w-md", className)}>
      <div className="card p-6 shadow-card sm:p-8">
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold text-navy-900 sm:text-3xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-2 text-sm leading-relaxed text-navy-500">
              {subtitle}
            </p>
          )}
        </div>
        {children}
      </div>

      {footer && (
        <div className="mt-6 text-center text-sm text-navy-500">{footer}</div>
      )}
    </div>
  );
}
