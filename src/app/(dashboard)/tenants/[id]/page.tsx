import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSessionDorm } from "@/lib/authz";
import { canDeleteRecords, canDeleteTenant, canManageDorm } from "@/lib/domain";
import { fullTenantName } from "@/lib/format";
import { getTenant } from "@/lib/tenants";
import { th } from "@/lib/i18n/th";
import { entityIdSchema } from "@/lib/schemas";
import { deleteTenantAction } from "../actions";
import { ConfirmSubmit } from "@/components/ui/ConfirmSubmit";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { PortalAccessForm } from "./portal-access-form";

export default async function TenantDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const id = entityIdSchema.parse((await params).id);
  const session = await requireSessionDorm();
  const tenant = await getTenant(session.dormitoryId, id);
  if (!tenant) {
    notFound();
  }
  const deletable = canDeleteRecords(session.role) && canDeleteTenant(tenant.leases.length);

  return (
    <div className="space-y-5">
      <SurfaceCard className="space-y-4">
        <h1 className="text-[18px] font-semibold">{fullTenantName(tenant)}</h1>
        <p className="text-sm text-ink-secondary">
          {th.gender[tenant.gender]}
          {tenant.phone ? ` · ${tenant.phone}` : ""}
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href={`/tenants/${tenant.id}/edit`} className="rounded-md bg-primary-soft px-4 py-2 text-sm text-primary">
            {th.edit}
          </Link>
          {deletable ? (
            <ConfirmSubmit
              action={deleteTenantAction.bind(null, tenant.id)}
              label={th.delete}
              message={th.crud.confirmDelete}
            />
          ) : null}
        </div>
      </SurfaceCard>
      {canManageDorm(session.role) ? (
        <SurfaceCard>
          <h2 className="mb-3 text-[16px] font-semibold">{th.portal.title}</h2>
          <PortalAccessForm tenantId={tenant.id} accountEmail={tenant.account?.email} />
        </SurfaceCard>
      ) : null}
      <SurfaceCard>
        <h2 className="mb-3 text-[16px] font-semibold">{th.nav.leases}</h2>
        {tenant.leases.length === 0 ? (
          <p className="text-sm text-ink-secondary">{th.crud.emptyLeases}</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {tenant.leases.map((lease) => (
              <li key={lease.id} className="flex items-center gap-2">
                <Link href={`/leases/${lease.id}`} className="text-primary">
                  ห้อง {lease.room.number}
                </Link>
                <StatusBadge status={lease.status} />
              </li>
            ))}
          </ul>
        )}
      </SurfaceCard>
    </div>
  );
}
