import Link from "next/link";
import { formatBahtText, formatThaiDateShort, formatThaiTime, initialsFromName } from "@/lib/format";
import { th } from "@/lib/i18n/th";
import { EmptyState, SurfaceCard } from "@/components/ui/SurfaceCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { DashboardSummary } from "@/types/dashboard";

export function RecentPaymentsList({ payments }: { payments: DashboardSummary["recentPayments"] }) {
  return (
    <SurfaceCard padding="p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[18px] font-semibold">{th.recentPayments.title}</h2>
        <Link href="/finance" className="text-sm text-primary">
          {th.recentPayments.viewAll}
        </Link>
      </div>
      {payments.length === 0 ? (
        <EmptyState
          message={th.recentPayments.empty}
          actionHref="/finance/payments/new"
          actionLabel={th.recentPayments.record}
        />
      ) : (
        <ul>
          {payments.map((payment) => (
            <li key={payment.id} className="flex items-center gap-3 border-b border-line py-3 last:border-b-0">
              {payment.avatarUrl ? (
                <img src={payment.avatarUrl} alt="" className="size-9 rounded-full object-cover" />
              ) : (
                <span className="flex size-9 items-center justify-center rounded-full bg-tone-blue-soft text-sm font-medium text-tone-blue-solid">
                  {initialsFromName(payment.tenantName)}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-medium">{payment.tenantName}</p>
                <p className="text-[12px] text-ink-muted">
                  ห้อง {payment.roomNumber} | {formatBahtText(payment.amount)} /{" "}
                  {formatThaiDateShort(new Date(payment.paidAt))} {formatThaiTime(new Date(payment.paidAt))}
                </p>
              </div>
              <StatusBadge status={payment.status} />
            </li>
          ))}
        </ul>
      )}
    </SurfaceCard>
  );
}
