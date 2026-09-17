import Link from "next/link";
import { requireSessionDorm } from "@/lib/authz";
import { listRooms } from "@/lib/rooms";
import { formatRent, fullTenantName, satangToBaht } from "@/lib/format";
import { th } from "@/lib/i18n/th";
import { PageHeader } from "@/components/ui/Form";
import { EmptyState, SurfaceCard } from "@/components/ui/SurfaceCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { roomFiltersSchema } from "@/lib/schemas";

export default async function RoomsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const session = await requireSessionDorm();
  const rawParams = await searchParams;
  const params = roomFiltersSchema.parse(rawParams);
  const rooms = await listRooms(session.dormitoryId, params);

  return (
    <>
      <PageHeader
        title={th.nav.rooms}
        description={th.pageHint.rooms}
        actionHref="/rooms/new"
        actionLabel={th.crud.addRoom}
      />
      <SurfaceCard>
        <form className="filter-bar" method="get">
          <input
            name="q"
            defaultValue={params.q}
            placeholder={th.crud.roomNumber}
            className="rounded-md border border-line px-3 py-2 text-sm"
          />
          <select name="status" defaultValue={params.status ?? ""} className="rounded-md border border-line px-3 py-2 text-sm">
            <option value="">{th.all}</option>
            <option value="OCCUPIED">{th.status.OCCUPIED}</option>
            <option value="VACANT">{th.status.VACANT}</option>
          </select>
          <button type="submit" className="rounded-md bg-primary-soft px-3 py-2 text-sm text-primary">
            {th.filter}
          </button>
        </form>
        {rooms.length === 0 ? (
          <EmptyState message={th.crud.emptyRooms} actionHref="/rooms/new" actionLabel={th.crud.addRoom} />
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table min-w-[640px]">
              <thead className="text-ink-muted">
                <tr>
                  <th className="py-2 font-medium">{th.crud.roomNumber}</th>
                  <th className="py-2 font-medium">{th.crud.floor}</th>
                  <th className="py-2 font-medium">{th.crud.tenant}</th>
                  <th className="py-2 font-medium">{th.crud.monthlyRent}</th>
                  <th className="py-2 font-medium">{th.crud.statusLabel}</th>
                </tr>
              </thead>
              <tbody>
                {rooms.map((room) => {
                  const lease = room.leases[0];
                  return (
                    <tr key={room.id} className="border-t border-line">
                      <td className="py-3">
                        <Link href={`/rooms/${room.id}`} className="font-medium text-primary">
                          {room.number}
                        </Link>
                      </td>
                      <td className="py-3">{room.floor}</td>
                      <td className="py-3">{lease ? fullTenantName(lease.tenant) : "-"}</td>
                      <td className="py-3 tabular">{formatRent(satangToBaht(room.monthlyRent))}</td>
                      <td className="py-3">
                        <StatusBadge status={room.status} />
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
