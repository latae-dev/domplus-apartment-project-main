import type { Plan } from "@/generated/prisma";
import { prisma } from "@/lib/db";
import { appendAudit } from "@/lib/audit";

export async function assertPlatformAdmin(userId: string): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { isPlatformAdmin: true },
  });
  if (!user?.isPlatformAdmin) {
    throw new Error("FORBIDDEN_ROLE");
  }
}

export async function listDormitoryPlans(userId: string) {
  await assertPlatformAdmin(userId);
  return prisma.dormitory.findMany({
    select: {
      id: true,
      name: true,
      plan: true,
      _count: { select: { members: true, rooms: true } },
    },
    orderBy: { name: "asc" },
  });
}

export async function updateDormitoryPlan(
  userId: string,
  dormitoryId: string,
  plan: Plan,
): Promise<void> {
  await assertPlatformAdmin(userId);
  await prisma.$transaction(async (tx) => {
    await tx.dormitory.update({
      where: { id: dormitoryId },
      data: { plan },
    });
    await appendAudit(
      {
        actorId: userId,
        dormitoryId,
        action: "PLAN_CHANGED",
        entityType: "Dormitory",
        entityId: dormitoryId,
        metadata: { plan },
      },
      tx,
    );
  });
}
