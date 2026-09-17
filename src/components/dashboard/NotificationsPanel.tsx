import Link from "next/link";
import { formatRelativeTh } from "@/lib/format";
import { th } from "@/lib/i18n/th";
import { cn } from "@/lib/utils";
import { EmptyState, SurfaceCard } from "@/components/ui/SurfaceCard";
import { NOTIFICATION_ICONS } from "@/components/notifications/types";
import type { DashboardSummary } from "@/types/dashboard";

export function NotificationsPanel({
  notifications,
  now,
}: {
  notifications: DashboardSummary["notifications"];
  now: Date;
}) {
  return (
    <SurfaceCard>
      <h2 className="mb-3 text-[18px] font-semibold">{th.notifications.title}</h2>
      {notifications.length === 0 ? (
        <EmptyState message={th.notifications.empty} />
      ) : (
        <ul className="space-y-1">
          {notifications.map((item) => {
            const meta = NOTIFICATION_ICONS[item.type];
            const Icon = meta.icon;
            return (
              <li key={item.id}>
                <Link
                  href={item.href ?? "/"}
                  className="flex items-start gap-3 rounded-md p-2 -mx-2 hover:bg-row-hover"
                >
                  <span
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-full text-white",
                      meta.className,
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className={cn("text-[14px]", item.readAt ? "font-medium" : "font-semibold")}>
                        {item.title}
                      </span>
                      <span className="shrink-0 text-[11px] text-ink-muted">
                        {formatRelativeTh(new Date(item.createdAt), now)}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-[12px] text-ink-secondary">{item.body}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </SurfaceCard>
  );
}
