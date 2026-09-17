import { prisma } from "@/lib/db";
import { assertCanDeleteRecords, canDeleteRoom } from "@/lib/domain";
import { bahtToSatang } from "@/lib/format";
import type { RoomStatus, UserRole } from "@/generated/prisma";
import { assertFileUrlAccess } from "@/lib/files";
import { appendAudit } from "@/lib/audit";

const roomInclude = {
  leases: {
    where: { status: "ACTIVE" as const },
    take: 1,
    include: { tenant: true },
  },
  _count: { select: { leases: true } },
};

export async function listRooms(
  dormitoryId: string,
  filters: { q?: string; status?: RoomStatus },
) {
  return prisma.room.findMany({
    where: {
      dormitoryId,
      status: filters.status,
      number: filters.q ? { contains: filters.q } : undefined,
    },
    include: roomInclude,
    orderBy: [{ floor: "asc" }, { number: "asc" }],
  });
}

export async function getRoom(dormitoryId: string, id: string) {
  return prisma.room.findFirst({
    where: { id, dormitoryId },
    include: {
      leases: {
        include: { tenant: true },
        orderBy: { startDate: "desc" },
      },
      _count: { select: { leases: true } },
    },
  });
}

export async function listAllRooms(dormitoryId: string) {
  return prisma.room.findMany({
    where: { dormitoryId },
    orderBy: [{ floor: "asc" }, { number: "asc" }],
  });
}

export async function listVacantRooms(dormitoryId: string) {
  return prisma.room.findMany({
    where: { dormitoryId, status: "VACANT", leases: { none: { status: "ACTIVE" } } },
    orderBy: { number: "asc" },
  });
}

export async function createRoom(
  dormitoryId: string,
  input: { number: string; floor: number; monthlyRentBaht: number; coverImageUrl?: string | null },
) {
  await assertFileUrlAccess(dormitoryId, input.coverImageUrl);
  return prisma.room.create({
    data: {
      dormitoryId,
      number: input.number.trim(),
      floor: input.floor,
      monthlyRent: bahtToSatang(input.monthlyRentBaht),
      status: "VACANT",
      coverImageUrl: input.coverImageUrl || "/images/room-vacant.svg",
    },
  });
}

export async function updateRoom(
  dormitoryId: string,
  id: string,
  input: { number: string; floor: number; monthlyRentBaht: number; coverImageUrl?: string | null },
) {
  await assertFileUrlAccess(dormitoryId, input.coverImageUrl);
  const room = await prisma.room.findFirst({ where: { id, dormitoryId } });
  if (!room) {
    throw new Error("NOT_FOUND");
  }
  return prisma.room.update({
    where: { id },
    data: {
      number: input.number.trim(),
      floor: input.floor,
      monthlyRent: bahtToSatang(input.monthlyRentBaht),
      coverImageUrl: input.coverImageUrl || room.coverImageUrl,
    },
  });
}

export async function deleteRoom(
  dormitoryId: string,
  actorId: string,
  id: string,
  role: UserRole,
) {
  assertCanDeleteRecords(role);
  const room = await prisma.room.findFirst({
    where: { id, dormitoryId },
    include: { _count: { select: { leases: true } } },
  });
  if (!room) {
    throw new Error("NOT_FOUND");
  }
  if (!canDeleteRoom(room.status, room._count.leases)) {
    throw new Error("ROOM_NOT_DELETABLE");
  }
  await prisma.$transaction(async (tx) => {
    await tx.room.delete({ where: { id } });
    await appendAudit(
      {
        actorId,
        dormitoryId,
        action: "ROOM_DELETED",
        entityType: "Room",
        entityId: id,
      },
      tx,
    );
  });
}
