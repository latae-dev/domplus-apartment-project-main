import Link from "next/link";
import { requireSessionDorm } from "@/lib/authz";
import { fullTenantName } from "@/lib/format";
import { listTenants } from "@/lib/tenants";
import { th } from "@/lib/i18n/th";
import { PageHeader } from "@/components/ui/Form";
import { EmptyState, SurfaceCard } from "@/components/ui/SurfaceCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { tenantFiltersSchema } from "@/lib/schemas";

export default async function TenantsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; gender?: string }>;
}) {
  const session = await requireSessionDorm();
  const params = tenantFiltersSchema.parse(await searchParams);
  const tenants = await listTenants(session.dormitoryId, params);

  return (
    <>
      <PageHeader
        title={th.nav.tenants}
        description={th.pageHint.tenants}
        actionHref="/tenants/new"
        actionLabel={th.crud.addTenant}
      />
      <SurfaceCard>
        <form className="filter-bar" method="get">
          <input name="q" defaultValue={params.q} placeholder={th.search} className="rounded-md border border-line px-3 py-2 text-sm" />
          <select name="gender" defaultValue={params.gender ?? ""} className="rounded-md border border-line px-3 py-2 text-sm">
            <option value="">{th.all}</option>
            <option value="FEMALE">{th.gender.FEMALE}</option>
            <option value="MALE">{th.gender.MALE}</option>
          </select>
          <button type="submit" className="rounded-md bg-primary-soft px-3 py-2 text-sm text-primary">
            {th.filter}
          </button>
        </form>
        {tenants.length === 0 ? (
          <EmptyState message={th.crud.emptyTenants} actionHref="/tenants/new" actionLabel={th.crud.addTenant} />
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table min-w-[640px]">
              <thead className="text-ink-muted">
                <tr>
                  <th className="py-2 font-medium">{th.crud.tenant}</th>
                  <th className="py-2 font-medium">{th.crud.genderLabel}</th>
                  <th className="py-2 font-medium">{th.crud.room}</th>
                  <th className="py-2 font-medium">{th.crud.leaseStatus}</th>
                </tr>
              </thead>
              <tbody>
                {tenants.map((tenant) => {
                  const active = tenant.leases.find((lease) => lease.status === "ACTIVE");
                  return (
                    <tr key={tenant.id} className="border-t border-line">
                      <td className="py-3">
                        <Link href={`/tenants/${tenant.id}`} className="font-medium text-primary">
                          {fullTenantName(tenant)}
                        </Link>
                      </td>
                      <td className="py-3">{th.gender[tenant.gender]}</td>
                      <td className="py-3">{active ? active.room.number : "-"}</td>
                      <td className="py-3">
                        {active ? <StatusBadge status="ACTIVE" /> : <span className="text-ink-muted">-</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </SurfaceCard>
    </>
  );
}
