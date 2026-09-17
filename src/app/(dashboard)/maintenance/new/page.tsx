import { requireSessionDorm } from "@/lib/authz";
import { listAllRooms } from "@/lib/rooms";
import { MaintenanceForm } from "../maintenance-form";

export default async function NewMaintenancePage() {
  const session = await requireSessionDorm();
  const rooms = await listAllRooms(session.dormitoryId);
  return <MaintenanceForm rooms={rooms} />;
}
