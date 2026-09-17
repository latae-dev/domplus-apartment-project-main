import { compare, hash } from "bcryptjs";
import { Prisma, type UserRole } from "@/generated/prisma";
import { prisma } from "@/lib/db";
import { unstable_update } from "@/auth";
import { assertCanManageDorm, wouldRemoveLastOwner } from "@/lib/domain";
import { appendAudit } from "@/lib/audit";
import { assertFileUrlAccess } from "@/lib/files";

export async function listDormMembers(dormitoryId: string) {
  return prisma.dormitoryMember.findMany({
    where: { dormitoryId },
    include: { user: { select: { displayName: true, email: true } } },
    orderBy: { role: "asc" },
  });
}

export async function updateProfile(
  userId: string,
  dormitoryId: string,
  input: { displayName: string; avatarUrl?: string | null },
) {
  await assertFileUrlAccess(dormitoryId, input.avatarUrl);
  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      displayName: input.displayName.trim(),
      avatarUrl: input.avatarUrl?.trim() || null,
    },
  });
  await unstable_update({
    user: { displayName: user.displayName, avatarUrl: user.avatarUrl },
  });
  return user;
}

export async function changePassword(userId: string, currentPassword: string, nextPassword: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new Error("NOT_FOUND");
  }
  const ok = await compare(currentPassword, user.passwordHash);
  if (!ok) {
    throw new Error("BAD_PASSWORD");
  }
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: await hash(nextPassword, 10) },
  });
}

export async function updateDormName(dormitoryId: string, name: string, role: UserRole) {
  assertCanManageDorm(role);
  return prisma.dormitory.update({
    where: { id: dormitoryId },
    data: { name: name.trim() },
  });
}

export async function addDormMember(
  dormitoryId: string,
  actorRole: UserRole,
  input: { email: string; role: UserRole },
) {
  assertCanManageDorm(actorRole);
  const user = await prisma.user.findFirst({
    where: { email: { equals: input.email.trim(), mode: "insensitive" } },
  });
  if (!user) {
    throw new Error("MEMBER_NOT_FOUND");
  }
  const existing = await prisma.dormitoryMember.findUnique({
    where: { userId_dormitoryId: { userId: user.id, dormitoryId } },
  });
  if (existing) {
    throw new Error("MEMBER_EXISTS");
  }
  return prisma.dormitoryMember.create({
    data: { userId: user.id, dormitoryId, role: input.role },
  });
}

function assertOwner(role: UserRole): void {
  if (role !== "OWNER") {
    throw new Error("FORBIDDEN_ROLE");
  }
}

export async function updateDormMemberRole(
  dormitoryId: string,
  actorId: string,
  actorRole: UserRole,
  userId: string,
  role: UserRole,
): Promise<void> {
  assertOwner(actorRole);
  await prisma.$transaction(
    async (tx) => {
      await tx.$queryRaw`
        SELECT "userId"
        FROM "DormitoryMember"
        WHERE "dormitoryId" = ${dormitoryId}
        FOR UPDATE
      `;
      const member = await tx.dormitoryMember.findUnique({
        where: { userId_dormitoryId: { userId, dormitoryId } },
      });
      if (!member) {
        throw new Error("MEMBER_NOT_FOUND");
      }
      if (member.role === "OWNER" && role !== "OWNER") {
        const owners = await tx.dormitoryMember.count({
          where: { dormitoryId, role: "OWNER" },
        });
        if (wouldRemoveLastOwner(member.role, role, owners)) {
          throw new Error("LAST_OWNER");
        }
      }
      await tx.dormitoryMember.update({
        where: { userId_dormitoryId: { userId, dormitoryId } },
        data: { role },
      });
      await appendAudit(
        {
          actorId,
          dormitoryId,
          action: "MEMBER_ROLE_CHANGED",
          entityType: "DormitoryMember",
          entityId: userId,
          metadata: { role },
        },
        tx,
      );
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );
}

export async function removeDormMember(
  dormitoryId: string,
  actorId: string,
  actorRole: UserRole,
  userId: string,
): Promise<void> {
  assertOwner(actorRole);
  await prisma.$transaction(
    async (tx) => {
      await tx.$queryRaw`
        SELECT "userId"
        FROM "DormitoryMember"
        WHERE "dormitoryId" = ${dormitoryId}
        FOR UPDATE
      `;
      const member = await tx.dormitoryMember.findUnique({
        where: { userId_dormitoryId: { userId, dormitoryId } },
      });
      if (!member) {
        throw new Error("MEMBER_NOT_FOUND");
      }
      if (member.role === "OWNER") {
        const owners = await tx.dormitoryMember.count({
          where: { dormitoryId, role: "OWNER" },
        });
        if (wouldRemoveLastOwner(member.role, null, owners)) {
          throw new Error("LAST_OWNER");
        }
      }
      await tx.dormitoryMember.delete({
        where: { userId_dormitoryId: { userId, dormitoryId } },
      });
      await appendAudit(
        {
          actorId,
          dormitoryId,
          action: "MEMBER_REMOVED",
          entityType: "DormitoryMember",
          entityId: userId,
        },
        tx,
      );
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );
}
