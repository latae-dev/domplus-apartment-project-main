import { Prisma, type LeaseStatus, type UserRole } from "@/generated/prisma";
import { prisma } from "@/lib/db";
import { assertCanDeleteRecords, canCreateActiveLease, occupancyAfterEndingActiveLease } from "@/lib/domain";
import { bahtToSatang, satangToBaht } from "@/lib/format";
import { notifyLeaseExpiringOnce, notifyRoomAvailable, syncExpiringLeaseNotifications } from "@/lib/notifications";
import { appendAudit } from "@/lib/audit";

export async function listLeases(
  dormitoryId: string,
  filters: { status?: LeaseStatus; expiring?: boolean },
  now = new Date(),
) {
  const thirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const leases = await prisma.lease.findMany({
    where: {
      room: { dormitoryId },
      status: filters.status,
      ...(filters.expiring
        ? { status: "ACTIVE", endDate: { gt: now, lte: thirtyDays } }
        : {}),
    },
    include: { room: true, tenant: true },
    orderBy: { endDate: "asc" },
  });
  await syncExpiringLeaseNotifications(dormitoryId, now);
  return leases;
}

export async function listActiveLeases(dormitoryId: string) {
  return prisma.lease.findMany({
    where: { status: "ACTIVE", room: { dormitoryId } },
    include: { room: true, tenant: true },
    orderBy: { room: { number: "asc" } },
  });
}

export async function getLease(dormitoryId: string, id: string) {
  return prisma.lease.findFirst({
    where: { id, room: { dormitoryId } },
    include: { room: true, tenant: true, payments: { orderBy: { period: "desc" } } },
  });
}

export async function createLease(
  dormitoryId: string,
  actorId: string,
  input: {
    roomId: string;
    tenantId: string;
    startDate: Date;
    endDate: Date;
    rentBaht: number;
    depositBaht: number;
  },
) {
  if (input.endDate <= input.startDate) {
    throw new Error("INVALID_DATES");
  }

  const lease = await prisma.$transaction(
    async (tx) => {
      await tx.$queryRaw`
        SELECT "id"
        FROM "Room"
        WHERE "id" = ${input.roomId} AND "dormitoryId" = ${dormitoryId}
        FOR UPDATE
      `;
      const [room, tenant] = await Promise.all([
        tx.room.findFirst({
          where: { id: input.roomId, dormitoryId },
          include: { _count: { select: { leases: { where: { status: "ACTIVE" } } } } },
        }),
        tx.tenant.findFirst({ where: { id: input.tenantId, dormitoryId } }),
      ]);
      if (!room || !tenant) {
        throw new Error("NOT_FOUND");
      }
      if (!canCreateActiveLease(room.status, room._count.leases > 0)) {
        throw new Error("ROOM_NOT_VACANT");
      }

      const created = await tx.lease.create({
        data: {
          roomId: room.id,
          tenantId: tenant.id,
          startDate: input.startDate,
          endDate: input.endDate,
          rent: bahtToSatang(input.rentBaht),
          deposit: bahtToSatang(input.depositBaht),
          status: "ACTIVE",
        },
        include: { room: true },
      });
      await tx.room.update({
        where: { id: room.id },
        data: {
          status: "OCCUPIED",
          coverImageUrl: room.coverImageUrl?.includes("vacant")
            ? "/images/room-occupied.svg"
            : room.coverImageUrl,
        },
      });
      await appendAudit(
        {
          actorId,
          dormitoryId,
          action: "LEASE_CREATED",
          entityType: "Lease",
          entityId: created.id,
        },
        tx,
      );
      return created;
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );

  await notifyLeaseExpiringOnce({
    dormitoryId,
    leaseId: lease.id,
    roomNumber: lease.room.number,
    endDate: lease.endDate,
  });

  return lease;
}

export async function endLease(
  dormitoryId: string,
  id: string,
  nextStatus: "ENDED" | "CANCELLED",
  actorId: string,
  role: UserRole,
) {
  assertCanDeleteRecords(role);
  const lease = await prisma.lease.findFirst({
    where: { id, room: { dormitoryId } },
    include: { room: true },
  });
  if (!lease) {
    throw new Error("NOT_FOUND");
  }
  if (lease.status !== "ACTIVE") {
    throw new Error("LEASE_NOT_ACTIVE");
  }

  const roomStatus = await prisma.$transaction(async (tx) => {
    await tx.lease.update({ where: { id }, data: { status: nextStatus } });
    const remaining = await tx.lease.count({
      where: { roomId: lease.roomId, status: "ACTIVE", id: { not: id } },
    });
    const nextRoomStatus = occupancyAfterEndingActiveLease(remaining);
    await tx.room.update({
      where: { id: lease.roomId },
      data: {
        status: nextRoomStatus,
        coverImageUrl: nextRoomStatus === "VACANT" ? "/images/room-vacant.svg" : lease.room.coverImageUrl,
      },
    });
    await appendAudit(
      {
        actorId,
        dormitoryId,
        action: nextStatus === "ENDED" ? "LEASE_ENDED" : "LEASE_CANCELLED",
        entityType: "Lease",
        entityId: id,
      },
      tx,
    );
    return nextRoomStatus;
  });

  if (roomStatus === "VACANT") {
    await notifyRoomAvailable({
      dormitoryId,
      roomId: lease.room.id,
      roomNumber: lease.room.number,
      monthlyRentBaht: satangToBaht(lease.room.monthlyRent),
    });
  }
}
