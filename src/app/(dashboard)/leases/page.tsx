import Link from "next/link";
import { requireSessionDorm } from "@/lib/authz";
import { formatThaiDateShort, fullTenantName } from "@/lib/format";
import { listLeases } from "@/lib/leases";
import { th } from "@/lib/i18n/th";
import { PageHeader } from "@/components/ui/Form";
import { EmptyState, SurfaceCard } from "@/components/ui/SurfaceCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { leaseFiltersSchema } from "@/lib/schemas";

export default async function LeasesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; expiring?: string }>;
}) {
  const session = await requireSessionDorm();
  const params = leaseFiltersSchema.parse(await searchParams);
  const leases = await listLeases(session.dormitoryId, {
    status: params.status,
    expiring: params.expiring === "1",
  });

  return (
    <>
      <PageHeader
        title={th.nav.leases}
        description={th.pageHint.leases}
        actionHref="/leases/new"
        actionLabel={th.crud.addLease}
      />
      <SurfaceCard>
        <form className="filter-bar" method="get">
          <select name="status" defaultValue={params.status ?? ""} className="rounded-md border border-line px-3 py-2 text-sm">
            <option value="">{th.all}</option>
            <option value="ACTIVE">{th.status.ACTIVE}</option>
            <option value="ENDED">{th.status.ENDED}</option>
            <option value="CANCELLED">{th.status.CANCELLED}</option>
          </select>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="expiring" value="1" defaultChecked={params.expiring === "1"} />
            {th.crud.expiring}
          </label>
          <button type="submit" className="rounded-md bg-primary-soft px-3 py-2 text-sm text-primary">
            {th.filter}
          </button>
        </form>
        {leases.length === 0 ? (
          <EmptyState message={th.crud.emptyLeases} actionHref="/leases/new" actionLabel={th.crud.addLease} />
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table min-w-[720px]">
              <thead className="text-ink-muted">
                <tr>
                  <th className="py-2 font-medium">{th.crud.room}</th>
                  <th className="py-2 font-medium">{th.crud.tenant}</th>
                  <th className="py-2 font-medium">{th.crud.endDate}</th>
                  <th className="py-2 font-medium">{th.crud.statusLabel}</th>
                </tr>
              </thead>
              <tbody>
                {leases.map((lease) => (
                  <tr key={lease.id} className="border-t border-line">
                    <td className="py-3">
                      <Link href={`/leases/${lease.id}`} className="font-medium text-primary">
                        {lease.room.number}
                      </Link>
                    </td>
                    <td className="py-3">{fullTenantName(lease.tenant)}</td>
                    <td className="py-3">{formatThaiDateShort(lease.endDate)}</td>
                    <td className="py-3">
                      <StatusBadge status={lease.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SurfaceCard>
    </>
  );
}
