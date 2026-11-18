"use client";

import { Download } from "lucide-react";
import { toCSV } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

export function ExportButton({
  rows,
  filename,
  label = "Export CSV",
  disabled,
}: {
  rows: Record<string, unknown>[];
  filename: string;
  label?: string;
  disabled?: boolean;
}) {
  function download() {
    const csv = toCSV(rows);
    const blob = new Blob([csv || "\uFEFF"], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={download}
      disabled={disabled || rows.length === 0}
    >
      <Download className="h-4 w-4" />
      {label}
    </Button>
  );
}
