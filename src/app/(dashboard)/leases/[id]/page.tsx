import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSessionDorm } from "@/lib/authz";
import { canDeleteRecords } from "@/lib/domain";
import { formatBaht, formatThaiDateShort, fullTenantName, satangToBaht } from "@/lib/format";
import { getLease } from "@/lib/leases";
import { th } from "@/lib/i18n/th";
import { entityIdSchema } from "@/lib/schemas";
import { endLeaseAction } from "../actions";
import { ConfirmSubmit } from "@/components/ui/ConfirmSubmit";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { PrintButton } from "@/components/ui/PrintButton";

export default async function LeaseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const id = entityIdSchema.parse((await params).id);
  const session = await requireSessionDorm();
  const lease = await getLease(session.dormitoryId, id);
  if (!lease) {
    notFound();
  }

  return (
    <div className="space-y-5">
      <SurfaceCard className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-[18px] font-semibold">
            {th.nav.leases} ห้อง {lease.room.number}
          </h1>
          <StatusBadge status={lease.status} />
        </div>
        <PrintButton />
        <p className="text-sm">
          <Link href={`/tenants/${lease.tenantId}`} className="text-primary">
            {fullTenantName(lease.tenant)}
          </Link>
        </p>
        <p className="text-sm text-ink-secondary">
          {formatThaiDateShort(lease.startDate)} - {formatThaiDateShort(lease.endDate)} ·{" "}
          {formatBaht(satangToBaht(lease.rent))}
        </p>
        {lease.status === "ACTIVE" ? (
          <div className="flex flex-wrap gap-3">
            {canDeleteRecords(session.role) ? (
              <>
                <ConfirmSubmit
                  action={endLeaseAction.bind(null, lease.id, "ENDED")}
                  label={th.crud.endLease}
                  message={th.crud.confirmEndLease}
                />
                <ConfirmSubmit
                  action={endLeaseAction.bind(null, lease.id, "CANCELLED")}
                  label={th.crud.cancelLease}
                  message={th.crud.confirmCancelLease}
                />
              </>
            ) : null}
            <Link href={`/finance/payments/new?leaseId=${lease.id}`} className="rounded-md bg-primary px-4 py-2 text-sm text-white">
              {th.crud.addPayment}
            </Link>
          </div>
        ) : null}
      </SurfaceCard>
    </div>
  );
}
