import { createHash, randomBytes } from "node:crypto";
import { hash } from "bcryptjs";
import { Prisma, type UserRole } from "@/generated/prisma";
import { prisma } from "@/lib/db";
import { appendAudit } from "@/lib/audit";

const INVITATION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function digestToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createDormInvitation(
  dormitoryId: string,
  invitedById: string,
  actorRole: UserRole,
  input: { email: string; role: UserRole },
): Promise<{ token: string; expiresAt: Date }> {
  if (actorRole !== "OWNER") {
    throw new Error("FORBIDDEN_ROLE");
  }
  const email = input.email.trim().toLowerCase();
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    const existingMember = await prisma.dormitoryMember.findUnique({
      where: { userId_dormitoryId: { userId: existingUser.id, dormitoryId } },
    });
    if (existingMember) {
      throw new Error("MEMBER_EXISTS");
    }
  }

  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + INVITATION_TTL_MS);
  await prisma.$transaction(async (tx) => {
    await tx.dormitoryInvitation.updateMany({
      where: { dormitoryId, email, acceptedAt: null },
      data: { acceptedAt: new Date() },
    });
    const invitation = await tx.dormitoryInvitation.create({
      data: {
        dormitoryId,
        invitedById,
        email,
        role: input.role,
        tokenHash: digestToken(token),
        expiresAt,
      },
    });
    await appendAudit(
      {
        actorId: invitedById,
        dormitoryId,
        action: "MEMBER_INVITED",
        entityType: "DormitoryInvitation",
        entityId: invitation.id,
        metadata: { role: input.role },
      },
      tx,
    );
  });
  return { token, expiresAt };
}

export async function listPendingInvitations(dormitoryId: string) {
  return prisma.dormitoryInvitation.findMany({
    where: { dormitoryId, acceptedAt: null, expiresAt: { gt: new Date() } },
    select: { id: true, email: true, role: true, expiresAt: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getInvitationPreview(token: string) {
  return prisma.dormitoryInvitation.findUnique({
    where: { tokenHash: digestToken(token) },
    select: {
      email: true,
      role: true,
      expiresAt: true,
      acceptedAt: true,
      dormitory: { select: { name: true } },
    },
  });
}

export async function acceptDormInvitation(input: {
  token: string;
  currentUserId?: string;
  displayName?: string;
  password?: string;
}): Promise<{ userId: string; dormitoryId: string; email: string }> {
  const invitation = await prisma.dormitoryInvitation.findUnique({
    where: { tokenHash: digestToken(input.token) },
  });
  if (!invitation || invitation.acceptedAt || invitation.expiresAt <= new Date()) {
    throw new Error("INVITATION_INVALID");
  }

  const existingUser = await prisma.user.findUnique({ where: { email: invitation.email } });
  if (existingUser && !input.currentUserId) {
    throw new Error("SIGN_IN_REQUIRED");
  }
  if (existingUser && input.currentUserId !== existingUser.id) {
    throw new Error("INVITATION_EMAIL_MISMATCH");
  }
  if (!existingUser && input.currentUserId) {
    throw new Error("INVITATION_EMAIL_MISMATCH");
  }
  if (!existingUser && (!input.displayName || !input.password)) {
    throw new Error("INVITATION_ACCOUNT_REQUIRED");
  }
  const passwordHash = !existingUser && input.password ? await hash(input.password, 10) : null;

  return prisma.$transaction(
    async (tx) => {
      const claimed = await tx.dormitoryInvitation.updateMany({
        where: {
          id: invitation.id,
          acceptedAt: null,
          expiresAt: { gt: new Date() },
        },
        data: { acceptedAt: new Date() },
      });
      if (claimed.count !== 1) {
        throw new Error("INVITATION_INVALID");
      }

      const user =
        existingUser ??
        (await tx.user.create({
          data: {
            email: invitation.email,
            passwordHash: passwordHash!,
            displayName: input.displayName!.trim(),
            role: invitation.role,
          },
        }));
      await tx.dormitoryMember.create({
        data: {
          userId: user.id,
          dormitoryId: invitation.dormitoryId,
          role: invitation.role,
        },
      });
      await appendAudit(
        {
          actorId: user.id,
          dormitoryId: invitation.dormitoryId,
          action: "INVITATION_ACCEPTED",
          entityType: "DormitoryMember",
          entityId: user.id,
          metadata: { role: invitation.role },
        },
        tx,
      );
      return {
        userId: user.id,
        dormitoryId: invitation.dormitoryId,
        email: invitation.email,
      };
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  ).catch((error: unknown) => {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new Error("MEMBER_EXISTS");
    }
    throw error;
  });
}
