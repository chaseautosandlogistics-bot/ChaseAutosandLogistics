const STATS = [
  { value: "500+", label: "Vehicles delivered" },
  { value: "2,000+", label: "Electronics shipped" },
  { value: "12", label: "Months warranty" },
  { value: "24/7", label: "Customer support" },
];

export function StatsBand() {
  return (
    <section className="bg-navy-900">
      <div className="container-page grid grid-cols-2 gap-8 py-14 text-center lg:grid-cols-4">
        {STATS.map((stat) => (
          <div key={stat.label}>
            <p className="font-display text-3xl font-bold text-white sm:text-4xl">
              {stat.value}
            </p>
            <p className="mt-2 text-sm font-medium uppercase tracking-wide text-navy-300">
              {stat.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
