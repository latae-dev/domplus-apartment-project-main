import { notFound } from "next/navigation";
import { requireSessionDorm } from "@/lib/authz";
import { getRoom } from "@/lib/rooms";
import { RoomForm } from "../../room-form";
import { entityIdSchema } from "@/lib/schemas";

export default async function EditRoomPage({ params }: { params: Promise<{ id: string }> }) {
  const id = entityIdSchema.parse((await params).id);
  const session = await requireSessionDorm();
  const room = await getRoom(session.dormitoryId, id);
  if (!room) {
    notFound();
  }
  return <RoomForm room={room} />;
}
