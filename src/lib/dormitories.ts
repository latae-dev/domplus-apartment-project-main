import { canAccessDormitory } from "@/lib/domain";
import { prisma } from "@/lib/db";
import { unstable_update } from "@/auth";
import { appendAudit } from "@/lib/audit";

export async function listUserDormitories(userId: string) {
  const memberships = await prisma.dormitoryMember.findMany({
    where: { userId },
    include: { dormitory: true },
    orderBy: { dormitory: { name: "asc" } },
  });
  return memberships.map((item) => ({
    id: item.dormitory.id,
    name: item.dormitory.name,
    plan: item.dormitory.plan,
    role: item.role,
  }));
}

export async function switchDormitory(userId: string, dormitoryId: string): Promise<void> {
  const memberships = await prisma.dormitoryMember.findMany({
    where: { userId },
    select: { dormitoryId: true, role: true },
  });
  if (!canAccessDormitory(
    memberships.map((item) => item.dormitoryId),
    dormitoryId,
  )) {
    throw new Error("FORBIDDEN_DORM");
  }
  const membership = memberships.find((item) => item.dormitoryId === dormitoryId);
  if (!membership) {
    throw new Error("FORBIDDEN_DORM");
  }
  await appendAudit({
    actorId: userId,
    dormitoryId,
    action: "DORMITORY_SWITCHED",
    entityType: "Dormitory",
    entityId: dormitoryId,
  });
  await unstable_update({
    user: { dormitoryId, role: membership.role },
  });
}

export async function createDormitory(userId: string, name: string): Promise<string> {
  const dorm = await prisma.$transaction(async (tx) => {
    const created = await tx.dormitory.create({
      data: {
        name: name.trim(),
        plan: "FREE",
        members: { create: { userId, role: "OWNER" } },
      },
    });
    await appendAudit(
      {
        actorId: userId,
        dormitoryId: created.id,
        action: "DORMITORY_CREATED",
        entityType: "Dormitory",
        entityId: created.id,
      },
      tx,
    );
    return created;
  });
  await switchDormitory(userId, dorm.id);
  return dorm.id;
}
