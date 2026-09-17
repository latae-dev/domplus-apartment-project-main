import type { MaintenanceStatus, UserRole } from "@/generated/prisma";
import { prisma } from "@/lib/db";
import { assertCanDeleteRecords } from "@/lib/domain";
import { notifyMaintenanceNew } from "@/lib/notifications";
import { appendAudit } from "@/lib/audit";

export async function listMaintenance(dormitoryId: string, filters: { status?: MaintenanceStatus }) {
  return prisma.maintenanceRequest.findMany({
    where: {
      room: { dormitoryId },
      status: filters.status,
    },
    include: { room: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getMaintenance(dormitoryId: string, id: string) {
  return prisma.maintenanceRequest.findFirst({
    where: { id, room: { dormitoryId } },
    include: { room: true },
  });
}

export async function createMaintenance(
  dormitoryId: string,
  input: { roomId: string; title: string },
) {
  const room = await prisma.room.findFirst({ where: { id: input.roomId, dormitoryId } });
  if (!room) {
    throw new Error("NOT_FOUND");
  }

  const created = await prisma.maintenanceRequest.create({
    data: {
      roomId: room.id,
      title: input.title.trim(),
      status: "PENDING",
    },
  });

  await notifyMaintenanceNew({
    dormitoryId,
    roomNumber: room.number,
    title: created.title,
    maintenanceId: created.id,
  });

  return created;
}

export async function updateMaintenance(
  dormitoryId: string,
  id: string,
  input: { title: string; status: MaintenanceStatus },
) {
  const item = await prisma.maintenanceRequest.findFirst({
    where: { id, room: { dormitoryId } },
  });
  if (!item) {
    throw new Error("NOT_FOUND");
  }
  return prisma.maintenanceRequest.update({
    where: { id },
    data: { title: input.title.trim(), status: input.status },
  });
}

export async function deleteMaintenance(
  dormitoryId: string,
  actorId: string,
  id: string,
  role: UserRole,
) {
  assertCanDeleteRecords(role);
  const item = await prisma.maintenanceRequest.findFirst({
    where: { id, room: { dormitoryId } },
  });
  if (!item) {
    throw new Error("NOT_FOUND");
  }
  if (item.status !== "CANCELLED" && item.status !== "DONE") {
    throw new Error("MAINTENANCE_NOT_DELETABLE");
  }
  await prisma.$transaction(async (tx) => {
    await tx.maintenanceRequest.delete({ where: { id } });
    await appendAudit(
      {
        actorId,
        dormitoryId,
        action: "MAINTENANCE_DELETED",
        entityType: "MaintenanceRequest",
        entityId: id,
      },
      tx,
    );
  });
}
