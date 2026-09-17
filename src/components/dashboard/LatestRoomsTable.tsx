import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatRent, formatThaiDateShort } from "@/lib/format";
import { th } from "@/lib/i18n/th";
import { SurfaceCard, EmptyState } from "@/components/ui/SurfaceCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { DashboardSummary } from "@/types/dashboard";

export function LatestRoomsTable({ rooms }: { rooms: DashboardSummary["latestRooms"] }) {
  return (
    <SurfaceCard padding="p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[18px] font-semibold">{th.latestRooms.title}</h2>
        <Link href="/rooms" className="text-sm text-primary">
          {th.latestRooms.viewAll}
        </Link>
      </div>
      {rooms.length === 0 ? (
        <EmptyState message={th.latestRooms.empty} />
      ) : (
        <ul>
          {rooms.map((room) => (
            <li key={room.id} className="border-b border-line last:border-b-0">
              <Link
                href={`/rooms/${room.id}`}
                className="flex items-center gap-3 rounded-md px-2 py-3 hover:bg-row-hover"
              >
                <img
                  src={room.coverImageUrl ?? "/images/room-occupied.svg"}
                  alt={`${th.crud.room} ${room.number}`}
                  className="h-10 w-14 rounded-sm object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-medium">
                    {th.crud.room} {room.number}
                  </p>
                  <p className="text-[12px] text-ink-muted">
                    {th.latestRooms.floor} {room.floor} | {formatRent(room.monthlyRent)}
                  </p>
                </div>
                <div className="hidden min-w-32 sm:block">
                  <p className="text-[14px]">{room.tenantName ?? th.latestRooms.emptyTenant}</p>
                  {room.leaseEndDate ? (
                    <p className="text-[12px] text-ink-muted">
                      {th.latestRooms.leaseEnd} {formatThaiDateShort(new Date(room.leaseEndDate))}
                    </p>
                  ) : null}
                </div>
                <StatusBadge status={room.status} />
                <ChevronRight className="size-4 text-ink-muted" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </SurfaceCard>
  );
}
