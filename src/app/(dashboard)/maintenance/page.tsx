import Link from "next/link";
import { requireSessionDorm } from "@/lib/authz";
import { formatRelativeTh } from "@/lib/format";
import { listMaintenance } from "@/lib/maintenance";
import { th } from "@/lib/i18n/th";
import { PageHeader } from "@/components/ui/Form";
import { EmptyState, SurfaceCard } from "@/components/ui/SurfaceCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { maintenanceFiltersSchema } from "@/lib/schemas";

export default async function MaintenancePage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const session = await requireSessionDorm();
  const params = maintenanceFiltersSchema.parse(await searchParams);
  const items = await listMaintenance(session.dormitoryId, { status: params.status });
  const now = new Date();

  return (
    <>
      <PageHeader
        title={th.nav.maintenance}
        description={th.pageHint.maintenance}
        actionHref="/maintenance/new"
        actionLabel={th.crud.addMaintenance}
      />
      <SurfaceCard>
        <form className="filter-bar" method="get">
          <select name="status" defaultValue={params.status ?? ""} className="rounded-md border border-line px-3 py-2 text-sm">
            <option value="">{th.all}</option>
            <option value="PENDING">{th.status.WAITING}</option>
            <option value="IN_PROGRESS">{th.status.IN_PROGRESS}</option>
            <option value="DONE">{th.status.DONE}</option>
            <option value="CANCELLED">{th.status.CANCELLED}</option>
          </select>
          <button type="submit" className="rounded-md bg-primary-soft px-3 py-2 text-sm text-primary">
            {th.filter}
          </button>
        </form>
        {items.length === 0 ? (
          <EmptyState
            message={th.crud.emptyMaintenance}
            actionHref="/maintenance/new"
            actionLabel={th.crud.addMaintenance}
          />
        ) : (
          <ul className="divide-y divide-line">
            {items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <Link href={`/maintenance/${item.id}`} className="font-medium text-primary">
                    {item.title}
                  </Link>
                  <p className="text-[12px] text-ink-muted">
                    ห้อง {item.room.number} · {formatRelativeTh(item.createdAt, now)}
                  </p>
                </div>
                <StatusBadge status={item.status} kind="maintenance" />
              </li>
            ))}
          </ul>
        )}
      </SurfaceCard>
    </>
  );
}
