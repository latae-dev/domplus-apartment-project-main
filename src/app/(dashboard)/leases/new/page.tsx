import { requireSessionDorm } from "@/lib/authz";
import { listVacantRooms } from "@/lib/rooms";
import { listSelectableTenants } from "@/lib/tenants";
import { LeaseForm } from "../lease-form";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { th } from "@/lib/i18n/th";
import { entityIdSchema } from "@/lib/schemas";

export default async function NewLeasePage({
  searchParams,
}: {
  searchParams: Promise<{ roomId?: string }>;
}) {
  const session = await requireSessionDorm();
  const params = await searchParams;
  const roomId = entityIdSchema.optional().catch(undefined).parse(params.roomId);
  const [rooms, tenants] = await Promise.all([
    listVacantRooms(session.dormitoryId),
    listSelectableTenants(session.dormitoryId),
  ]);

  if (rooms.length === 0 || tenants.length === 0) {
    return (
      <SurfaceCard>
        <h1 className="text-[18px] font-semibold">{th.crud.addLease}</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          {rooms.length === 0 ? th.errors.roomNotVacant : th.crud.emptyTenants}
        </p>
      </SurfaceCard>
    );
  }

  return <LeaseForm rooms={rooms} tenants={tenants} defaultRoomId={roomId} />;
}
