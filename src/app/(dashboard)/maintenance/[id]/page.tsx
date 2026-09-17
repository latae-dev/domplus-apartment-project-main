import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSessionDorm } from "@/lib/authz";
import { canDeleteRecords } from "@/lib/domain";
import { formatThaiDateShort } from "@/lib/format";
import { getMaintenance } from "@/lib/maintenance";
import { th } from "@/lib/i18n/th";
import { entityIdSchema } from "@/lib/schemas";
import { deleteMaintenanceAction } from "../actions";
import { ConfirmSubmit } from "@/components/ui/ConfirmSubmit";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { StatusBadge } from "@/components/ui/StatusBadge";

export default async function MaintenanceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const id = entityIdSchema.parse((await params).id);
  const session = await requireSessionDorm();
  const item = await getMaintenance(session.dormitoryId, id);
  if (!item) {
    notFound();
  }
  const canDelete = canDeleteRecords(session.role) && (item.status === "DONE" || item.status === "CANCELLED");

  return (
    <SurfaceCard className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-[18px] font-semibold">{item.title}</h1>
          <p className="text-sm text-ink-secondary">
            ห้อง {item.room.number} · {formatThaiDateShort(item.createdAt)}
          </p>
        </div>
        <StatusBadge status={item.status} kind="maintenance" />
      </div>
      <div className="flex flex-wrap gap-3">
        <Link href={`/maintenance/${item.id}/edit`} className="rounded-md bg-primary-soft px-4 py-2 text-sm text-primary">
          {th.edit}
        </Link>
        {canDelete ? (
          <ConfirmSubmit
            action={deleteMaintenanceAction.bind(null, item.id)}
            label={th.delete}
            message={th.crud.confirmDelete}
          />
        ) : null}
      </div>
    </SurfaceCard>
  );
}
