import { prisma } from "@/lib/db";
import { canDeleteMessage } from "@/lib/domain";
import { publishDormEvent } from "@/lib/realtime";
import type { UserRole } from "@/generated/prisma";
import { appendAudit } from "@/lib/audit";

export async function listMessages(dormitoryId: string) {
  return prisma.message.findMany({
    where: { dormitoryId },
    include: { author: { select: { displayName: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}

export async function createMessage(dormitoryId: string, authorId: string, body: string) {
  const trimmed = body.trim();
  if (!trimmed) {
    throw new Error("INVALID");
  }
  const created = await prisma.$transaction(async (tx) => {
    const message = await tx.message.create({
      data: { dormitoryId, authorId, body: trimmed.slice(0, 1000) },
      include: { author: { select: { displayName: true } } },
    });
    await appendAudit(
      {
        actorId: authorId,
        dormitoryId,
        action: "MESSAGE_CREATED",
        entityType: "Message",
        entityId: message.id,
      },
      tx,
    );
    return message;
  });
  publishDormEvent(dormitoryId, { type: "message" });
  return created;
}

export async function deleteMessage(
  dormitoryId: string,
  id: string,
  actor: { userId: string; role: UserRole },
) {
  const item = await prisma.message.findFirst({ where: { id, dormitoryId } });
  if (!item) {
    throw new Error("NOT_FOUND");
  }
  if (!canDeleteMessage(actor.role, item.authorId, actor.userId)) {
    throw new Error("FORBIDDEN_ROLE");
  }
  await prisma.$transaction(async (tx) => {
    await tx.message.delete({ where: { id } });
    await appendAudit(
      {
        actorId: actor.userId,
        dormitoryId,
        action: "MESSAGE_DELETED",
        entityType: "Message",
        entityId: id,
      },
      tx,
    );
  });
  publishDormEvent(dormitoryId, { type: "message" });
}
