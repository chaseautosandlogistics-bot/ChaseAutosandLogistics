function toEntries(specs: unknown): [string, string][] {
  if (!specs) return [];
  if (specs instanceof Map) {
    return Array.from(specs.entries()).map(([key, value]) => [
      String(key),
      String(value),
    ]);
  }
  if (typeof specs === "object") {
    return Object.entries(specs as Record<string, unknown>).map(
      ([key, value]) => [String(key), value == null ? "" : String(value)]
    );
  }
  return [];
}

export function ProductSpecs({ specs }: { specs: unknown }) {
  const entries = toEntries(specs);

  if (entries.length === 0) {
    return (
      <p className="text-sm text-navy-400">
        No specifications have been provided for this product yet.
      </p>
    );
  }

  return (
    <div className="table-wrap">
      <table className="table">
        <tbody>
          {entries.map(([key, value]) => (
            <tr key={key}>
              <th
                scope="row"
                className="w-1/3 border-t border-navy-100 bg-navy-50 text-left font-semibold text-navy-600"
              >
                {key}
              </th>
              <td>{value || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
