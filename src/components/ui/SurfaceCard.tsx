import { cn } from "@/lib/utils";
import { th } from "@/lib/i18n/th";

export function SurfaceCard({
  children,
  className,
  padding = "p-5",
}: {
  children: React.ReactNode;
  className?: string;
  padding?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-lg border border-line bg-surface shadow-card",
        padding,
        className,
      )}
    >
      {children}
    </section>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-skeleton", className)} />;
}

export function CardError({ message, onRetryHref }: { message: string; onRetryHref?: string }) {
  return (
    <SurfaceCard className="flex min-h-32 flex-col items-start justify-center gap-3">
      <p className="text-sm text-ink-secondary">{message}</p>
      {onRetryHref ? (
        <a href={onRetryHref} className="rounded-md bg-primary-soft px-3 py-2 text-sm text-primary">
          {th.retry}
        </a>
      ) : null}
    </SurfaceCard>
  );
}

export function EmptyState({
  message,
  actionHref,
  actionLabel,
}: {
  message: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-3 px-4 py-8 text-center">
      <p className="max-w-sm text-sm text-ink-secondary">{message}</p>
      {actionHref && actionLabel ? (
        <a
          href={actionHref}
          className="inline-flex min-h-10 items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white"
        >
          {actionLabel}
        </a>
      ) : null}
    </div>
  );
}
