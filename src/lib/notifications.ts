import { Prisma } from "@/generated/prisma";
import { formatBahtText, formatRent } from "@/lib/format";
import { daysUntil, isLeaseExpiring, leaseExpiringHref } from "@/lib/domain";
import { prisma } from "@/lib/db";
import { th } from "@/lib/i18n/th";
import { publishDormEvent } from "@/lib/realtime";

export async function publishUnread(dormitoryId: string): Promise<number> {
  const unread = await prisma.notification.count({ where: { dormitoryId, readAt: null } });
  publishDormEvent(dormitoryId, { type: "unread", unread });
  return unread;
}

export async function listNotifications(dormitoryId: string, take = 40) {
  return prisma.notification.findMany({
    where: { dormitoryId },
    orderBy: { createdAt: "desc" },
    take,
  });
}

export async function markNotificationRead(dormitoryId: string, id: string): Promise<number> {
  const item = await prisma.notification.findFirst({ where: { id, dormitoryId } });
  if (!item) {
    throw new Error("NOT_FOUND");
  }
  if (!item.readAt) {
    await prisma.notification.update({ where: { id }, data: { readAt: new Date() } });
  }
  return publishUnread(dormitoryId);
}

export async function markAllNotificationsRead(dormitoryId: string): Promise<number> {
  await prisma.notification.updateMany({
    where: { dormitoryId, readAt: null },
    data: { readAt: new Date() },
  });
  return publishUnread(dormitoryId);
}

export async function notifyMaintenanceNew(input: {
  dormitoryId: string;
  roomNumber: string;
  title: string;
  maintenanceId: string;
}): Promise<void> {
  await prisma.notification.create({
    data: {
      dormitoryId: input.dormitoryId,
      type: "MAINTENANCE_NEW",
      title: th.notificationTitle.MAINTENANCE_NEW,
      body: `ห้อง ${input.roomNumber} - ${input.title}`,
      href: `/maintenance/${input.maintenanceId}`,
    },
  });
  await publishUnread(input.dormitoryId);
}

export async function notifyPaymentReceived(input: {
  dormitoryId: string;
  roomNumber: string;
  amountBaht: number;
}): Promise<void> {
  await prisma.notification.create({
    data: {
      dormitoryId: input.dormitoryId,
      type: "PAYMENT_RECEIVED",
      title: th.notificationTitle.PAYMENT_RECEIVED,
      body: `ห้อง ${input.roomNumber} - ${formatBahtText(input.amountBaht)}`,
      href: "/finance",
    },
  });
  await publishUnread(input.dormitoryId);
}

export async function notifyRoomAvailable(input: {
  dormitoryId: string;
  roomId: string;
  roomNumber: string;
  monthlyRentBaht: number;
}): Promise<void> {
  await prisma.notification.create({
    data: {
      dormitoryId: input.dormitoryId,
      type: "ROOM_AVAILABLE",
      title: th.notificationTitle.ROOM_AVAILABLE,
      body: `ห้อง ${input.roomNumber} - ${formatRent(input.monthlyRentBaht)}`,
      href: `/rooms/${input.roomId}`,
    },
  });
  await publishUnread(input.dormitoryId);
}

export async function notifyLeaseExpiringOnce(input: {
  dormitoryId: string;
  leaseId: string;
  roomNumber: string;
  endDate: Date;
  now?: Date;
}): Promise<boolean> {
  const now = input.now ?? new Date();
  if (!isLeaseExpiring(input.endDate, now)) {
    return false;
  }

  const href = leaseExpiringHref(input.leaseId);
  const existing = await prisma.notification.findFirst({
    where: { dormitoryId: input.dormitoryId, type: "LEASE_EXPIRING", href },
  });
  if (existing) {
    return false;
  }

  const remaining = daysUntil(input.endDate, now);
  try {
    await prisma.notification.create({
      data: {
        dormitoryId: input.dormitoryId,
        type: "LEASE_EXPIRING",
        title: th.notificationTitle.LEASE_EXPIRING,
        body: `ห้อง ${input.roomNumber} - เหลือ ${remaining} วัน`,
        href,
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return false;
    }
    throw error;
  }
  await publishUnread(input.dormitoryId);
  return true;
}

export async function syncExpiringLeaseNotifications(dormitoryId: string, now = new Date()): Promise<void> {
  const leases = await prisma.lease.findMany({
    where: {
      status: "ACTIVE",
      room: { dormitoryId },
      endDate: { gt: now, lte: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000) },
    },
    include: { room: true },
  });

  const hrefs = leases.map((lease) => leaseExpiringHref(lease.id));
  const existing = hrefs.length
    ? await prisma.notification.findMany({
        where: { dormitoryId, type: "LEASE_EXPIRING", href: { in: hrefs } },
        select: { href: true },
      })
    : [];
  const seen = new Set(existing.map((item) => item.href));
  const pending = leases.filter((lease) => !seen.has(leaseExpiringHref(lease.id)));
  if (pending.length === 0) {
    return;
  }

  await prisma.notification.createMany({
    data: pending.map((lease) => ({
      dormitoryId,
      type: "LEASE_EXPIRING" as const,
      title: th.notificationTitle.LEASE_EXPIRING,
      body: `ห้อง ${lease.room.number} - เหลือ ${daysUntil(lease.endDate, now)} วัน`,
      href: leaseExpiringHref(lease.id),
    })),
    skipDuplicates: true,
  });
  await publishUnread(dormitoryId);
}
