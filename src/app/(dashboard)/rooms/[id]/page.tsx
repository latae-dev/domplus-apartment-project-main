import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSessionDorm } from "@/lib/authz";
import { canDeleteRoom, canDeleteRecords } from "@/lib/domain";
import { formatRent, formatThaiDateShort, fullTenantName, satangToBaht } from "@/lib/format";
import { getRoom } from "@/lib/rooms";
import { th } from "@/lib/i18n/th";
import { entityIdSchema } from "@/lib/schemas";
import { deleteRoomAction } from "../actions";
import { ConfirmSubmit } from "@/components/ui/ConfirmSubmit";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { StatusBadge } from "@/components/ui/StatusBadge";

export default async function RoomDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const id = entityIdSchema.parse((await params).id);
  const session = await requireSessionDorm();
  const room = await getRoom(session.dormitoryId, id);
  if (!room) {
    notFound();
  }
  const active = room.leases.find((lease) => lease.status === "ACTIVE");
  const deletable = canDeleteRecords(session.role) && canDeleteRoom(room.status, room._count.leases);

  return (
    <div className="space-y-5">
      <SurfaceCard className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm text-ink-muted">{th.nav.rooms}</p>
            <h1 className="text-[18px] font-semibold">ห้อง {room.number}</h1>
          </div>
          <StatusBadge status={room.status} />
        </div>
        <p className="text-sm text-ink-secondary">
          {th.crud.floor} {room.floor} · {formatRent(satangToBaht(room.monthlyRent))}
        </p>
        {active ? (
          <p className="text-sm">
            {th.crud.tenant}: {fullTenantName(active.tenant)} · {th.latestRooms.leaseEnd}{" "}
            {formatThaiDateShort(active.endDate)}
          </p>
        ) : (
          <p className="text-sm text-ink-secondary">{th.crud.noActiveLease}</p>
        )}
        <div className="flex flex-wrap gap-3">
          <Link href={`/rooms/${room.id}/edit`} className="rounded-md bg-primary-soft px-4 py-2 text-sm text-primary">
            {th.edit}
          </Link>
          {room.status === "VACANT" ? (
            <Link
              href={`/leases/new?roomId=${room.id}`}
              className="rounded-md bg-primary px-4 py-2 text-sm text-white"
            >
              {th.crud.createLeaseForRoom}
            </Link>
          ) : null}
          {deletable ? (
            <ConfirmSubmit
              action={deleteRoomAction.bind(null, room.id)}
              label={th.delete}
              message={th.crud.confirmDelete}
            />
          ) : null}
        </div>
      </SurfaceCard>
      <SurfaceCard>
        <h2 className="mb-3 text-[16px] font-semibold">{th.nav.leases}</h2>
        {room.leases.length === 0 ? (
          <p className="text-sm text-ink-secondary">{th.crud.emptyLeases}</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {room.leases.map((lease) => (
              <li key={lease.id}>
                <Link href={`/leases/${lease.id}`} className="text-primary">
                  {fullTenantName(lease.tenant)} · {th.status[lease.status]}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </SurfaceCard>
    </div>
  );
}
