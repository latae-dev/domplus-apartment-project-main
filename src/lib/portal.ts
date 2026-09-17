import { prisma } from "@/lib/db";
import { appendAudit } from "@/lib/audit";
import { publishDormEvent } from "@/lib/realtime";

export async function getPortalOverview(tenantId: string, dormitoryId: string) {
  const tenant = await prisma.tenant.findFirst({
    where: { id: tenantId, dormitoryId },
    include: {
      leases: {
        where: { status: "ACTIVE" },
        take: 1,
        include: {
          room: {
            include: {
              maintenance: { orderBy: { createdAt: "desc" }, take: 20 },
            },
          },
          payments: { orderBy: { period: "desc" }, take: 24 },
        },
      },
      conversation: {
        include: {
          messages: { orderBy: { createdAt: "desc" }, take: 50 },
        },
      },
    },
  });
  if (!tenant) {
    throw new Error("FORBIDDEN_DORM");
  }
  return tenant;
}

export async function createPortalMaintenance(
  tenantId: string,
  dormitoryId: string,
  title: string,
): Promise<void> {
  const lease = await prisma.lease.findFirst({
    where: { tenantId, status: "ACTIVE", room: { dormitoryId } },
    include: { room: true },
  });
  if (!lease) {
    throw new Error("LEASE_NOT_ACTIVE");
  }
  await prisma.$transaction(async (tx) => {
    const item = await tx.maintenanceRequest.create({
      data: { roomId: lease.roomId, title: title.trim(), status: "PENDING" },
    });
    await appendAudit(
      {
        dormitoryId,
        action: "PORTAL_MAINTENANCE_CREATED",
        entityType: "MaintenanceRequest",
        entityId: item.id,
      },
      tx,
    );
  });
  publishDormEvent(dormitoryId, { type: "message" });
}

export async function postTenantChatMessage(
  accountId: string,
  tenantId: string,
  dormitoryId: string,
  body: string,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const conversation = await tx.conversation.upsert({
      where: { tenantId },
      create: { tenantId, dormitoryId },
      update: {},
    });
    if (conversation.dormitoryId !== dormitoryId) {
      throw new Error("FORBIDDEN_DORM");
    }
    const message = await tx.chatMessage.create({
      data: {
        conversationId: conversation.id,
        senderType: "TENANT",
        senderTenantAccountId: accountId,
        body: body.trim(),
      },
    });
    await tx.conversation.update({
      where: { id: conversation.id },
      data: { tenantReadAt: message.createdAt },
    });
    await appendAudit(
      {
        dormitoryId,
        action: "TENANT_CHAT_MESSAGE_CREATED",
        entityType: "ChatMessage",
        entityId: message.id,
      },
      tx,
    );
  });
  publishDormEvent(dormitoryId, { type: "chat" });
}

export async function listChatRecipients(dormitoryId: string) {
  return prisma.tenant.findMany({
    where: { dormitoryId, account: { isNot: null } },
    include: {
      conversation: { select: { id: true } },
      leases: {
        where: { status: "ACTIVE", room: { dormitoryId } },
        take: 1,
        include: { room: { select: { number: true } } },
      },
    },
    orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
  });
}

export async function startStaffConversationMessage(
  dormitoryId: string,
  userId: string,
  tenantId: string,
  body: string,
): Promise<string> {
  const trimmed = body.trim();
  if (!trimmed) {
    throw new Error("INVALID");
  }
  const conversationId = await prisma.$transaction(async (tx) => {
    const tenant = await tx.tenant.findFirst({
      where: { id: tenantId, dormitoryId },
      include: { account: true },
    });
    if (!tenant) {
      throw new Error("NOT_FOUND");
    }
    if (!tenant.account) {
      throw new Error("PORTAL_ACCOUNT_MISSING");
    }
    const conversation = await tx.conversation.upsert({
      where: { tenantId },
      create: { tenantId, dormitoryId },
      update: {},
    });
    if (conversation.dormitoryId !== dormitoryId) {
      throw new Error("FORBIDDEN_DORM");
    }
    const message = await tx.chatMessage.create({
      data: {
        conversationId: conversation.id,
        senderType: "STAFF",
        senderUserId: userId,
        body: trimmed.slice(0, 2000),
      },
    });
    await tx.conversation.update({
      where: { id: conversation.id },
      data: { staffReadAt: message.createdAt },
    });
    await appendAudit(
      {
        actorId: userId,
        dormitoryId,
        action: "STAFF_CHAT_MESSAGE_CREATED",
        entityType: "ChatMessage",
        entityId: message.id,
      },
      tx,
    );
    return conversation.id;
  });
  publishDormEvent(dormitoryId, { type: "chat" });
  return conversationId;
}

export async function listStaffConversations(dormitoryId: string) {
  return prisma.conversation.findMany({
    where: { dormitoryId },
    include: {
      tenant: true,
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getStaffConversation(dormitoryId: string, id: string) {
  return prisma.conversation.findFirst({
    where: { id, dormitoryId },
    include: {
      tenant: true,
      messages: {
        orderBy: { createdAt: "desc" },
        take: 50,
        include: {
          senderUser: { select: { displayName: true } },
          senderTenantAccount: { include: { tenant: true } },
        },
      },
    },
  });
}

export async function postStaffChatMessage(
  dormitoryId: string,
  userId: string,
  conversationId: string,
  body: string,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const conversation = await tx.conversation.findFirst({
      where: { id: conversationId, dormitoryId },
    });
    if (!conversation) {
      throw new Error("NOT_FOUND");
    }
    const message = await tx.chatMessage.create({
      data: {
        conversationId,
        senderType: "STAFF",
        senderUserId: userId,
        body: body.trim(),
      },
    });
    await tx.conversation.update({
      where: { id: conversationId },
      data: { staffReadAt: message.createdAt },
    });
    await appendAudit(
      {
        actorId: userId,
        dormitoryId,
        action: "STAFF_CHAT_MESSAGE_CREATED",
        entityType: "ChatMessage",
        entityId: message.id,
      },
      tx,
    );
  });
  publishDormEvent(dormitoryId, { type: "chat" });
}

export async function markStaffConversationRead(
  dormitoryId: string,
  conversationId: string,
): Promise<void> {
  await prisma.conversation.updateMany({
    where: { id: conversationId, dormitoryId },
    data: { staffReadAt: new Date() },
  });
}

export async function markTenantConversationRead(
  tenantId: string,
  dormitoryId: string,
): Promise<void> {
  await prisma.conversation.updateMany({
    where: { tenantId, dormitoryId },
    data: { tenantReadAt: new Date() },
  });
}
