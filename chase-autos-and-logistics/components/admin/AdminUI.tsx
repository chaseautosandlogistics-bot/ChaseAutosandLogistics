export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-display text-2xl font-bold text-navy-900 sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-1 max-w-2xl text-sm text-navy-500">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      )}
    </div>
  );
}

export function AdminPanel({
  title,
  description,
  actions,
  children,
  className,
}: {
  title?: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={className}>
      {(title || actions) && (
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            {title && (
              <h2 className="font-display text-lg font-bold text-navy-900">
                {title}
              </h2>
            )}
            {description && (
              <p className="text-xs text-navy-400">{description}</p>
            )}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatTiles({
  items,
}: {
  items: { label: string; value: string }[];
}) {
  return (
    <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="card p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-navy-400">
            {item.label}
          </p>
          <p className="mt-1.5 font-display text-xl font-bold text-navy-900">
            {item.value}
          </p>
        </div>
      ))}
    </div>
  );
}
