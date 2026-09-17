"use client";

import { th } from "@/lib/i18n/th";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="print-hidden rounded-md bg-primary-soft px-4 py-2 text-sm text-primary"
    >
      {th.print.savePdf}
    </button>
  );
}
