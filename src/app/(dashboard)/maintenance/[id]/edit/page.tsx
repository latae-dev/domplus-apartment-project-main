import { notFound } from "next/navigation";
import { requireSessionDorm } from "@/lib/authz";
import { getMaintenance } from "@/lib/maintenance";
import { listAllRooms } from "@/lib/rooms";
import { MaintenanceForm } from "../../maintenance-form";
import { entityIdSchema } from "@/lib/schemas";

export default async function EditMaintenancePage({ params }: { params: Promise<{ id: string }> }) {
  const id = entityIdSchema.parse((await params).id);
  const session = await requireSessionDorm();
  const item = await getMaintenance(session.dormitoryId, id);
  if (!item) {
    notFound();
  }
  const rooms = await listAllRooms(session.dormitoryId);
  return <MaintenanceForm rooms={rooms} item={item} />;
}
