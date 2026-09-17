"use client";

import { ErrorPanel } from "@/components/layout/ErrorPanel";
import { th } from "@/lib/i18n/th";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const message =
    error.message === "FORBIDDEN_ROLE" || error.message === "Forbidden"
      ? th.errors.forbiddenRole
      : th.loadError;
  return <ErrorPanel title={th.errorPage.title} message={message} onRetry={reset} />;
}
