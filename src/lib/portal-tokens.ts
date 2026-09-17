import { createHash, randomBytes } from "node:crypto";
import { hash } from "bcryptjs";
import { Prisma, type PortalTokenType, type UserRole } from "@/generated/prisma";
import { prisma } from "@/lib/db";
import { appendAudit } from "@/lib/audit";

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

function tokenHash(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function isUsablePortalToken(
  token: { type: PortalTokenType; usedAt: Date | null; expiresAt: Date } | null,
  expectedType: PortalTokenType,
  now = new Date(),
): boolean {
  return Boolean(
    token &&
      token.type === expectedType &&
      !token.usedAt &&
      token.expiresAt > now,
  );
}

export async function createTenantPortalToken(
  dormitoryId: string,
  actorId: string,
  actorRole: UserRole,
  tenantId: string,
  email: string,
  type: PortalTokenType,
): Promise<{ token: string; type: PortalTokenType }> {
  if (actorRole !== "OWNER" && actorRole !== "MANAGER") {
    throw new Error("FORBIDDEN_ROLE");
  }
  const tenant = await prisma.tenant.findFirst({
    where: { id: tenantId, dormitoryId },
    include: { account: true },
  });
  if (!tenant) {
    throw new Error("NOT_FOUND");
  }
  if (type === "INVITE" && tenant.account) {
    throw new Error("PORTAL_ACCOUNT_EXISTS");
  }
  if (type === "RESET" && !tenant.account) {
    throw new Error("PORTAL_ACCOUNT_MISSING");
  }
  const normalizedEmail = (tenant.account?.email ?? email).trim().toLowerCase();
  const raw = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + TOKEN_TTL_MS);
  await prisma.$transaction(async (tx) => {
    await tx.tenantAccessToken.updateMany({
      where: { tenantId, type, usedAt: null },
      data: { usedAt: new Date() },
    });
    const created = await tx.tenantAccessToken.create({
      data: {
        tenantId,
        email: normalizedEmail,
        type,
        tokenHash: tokenHash(raw),
        expiresAt,
      },
    });
    await appendAudit(
      {
        actorId,
        dormitoryId,
        action: type === "INVITE" ? "PORTAL_INVITED" : "PORTAL_RESET_CREATED",
        entityType: "TenantAccessToken",
        entityId: created.id,
      },
      tx,
    );
  });
  return { token: raw, type };
}

export async function getTenantPortalToken(token: string, type: PortalTokenType) {
  return prisma.tenantAccessToken.findUnique({
    where: { tokenHash: tokenHash(token) },
    include: { tenant: { include: { account: true, dormitory: true } } },
  }).then((item) => (item && isUsablePortalToken(item, type) ? item : null));
}

export async function acceptTenantPortalInvite(
  token: string,
  password: string,
): Promise<string> {
  const item = await getTenantPortalToken(token, "INVITE");
  if (!item || item.tenant.account) {
    throw new Error("PORTAL_TOKEN_INVALID");
  }
  const passwordHash = await hash(password, 10);
  return prisma.$transaction(
    async (tx) => {
      const used = await tx.tenantAccessToken.updateMany({
        where: { id: item.id, usedAt: null, expiresAt: { gt: new Date() } },
        data: { usedAt: new Date() },
      });
      if (used.count !== 1) {
        throw new Error("PORTAL_TOKEN_INVALID");
      }
      const account = await tx.tenantAccount.create({
        data: { tenantId: item.tenantId, email: item.email, passwordHash },
      });
      await tx.conversation.upsert({
        where: { tenantId: item.tenantId },
        create: { tenantId: item.tenantId, dormitoryId: item.tenant.dormitoryId },
        update: {},
      });
      await appendAudit(
        {
          actorId: null,
          dormitoryId: item.tenant.dormitoryId,
          action: "PORTAL_ACCOUNT_CREATED",
          entityType: "TenantAccount",
          entityId: account.id,
        },
        tx,
      );
      return account.id;
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  ).catch((error: unknown) => {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new Error("PORTAL_ACCOUNT_EXISTS");
    }
    throw error;
  });
}

export async function resetTenantPortalPassword(
  token: string,
  password: string,
): Promise<string> {
  const item = await getTenantPortalToken(token, "RESET");
  if (!item?.tenant.account) {
    throw new Error("PORTAL_TOKEN_INVALID");
  }
  const account = item.tenant.account;
  const passwordHash = await hash(password, 10);
  return prisma.$transaction(async (tx) => {
    const used = await tx.tenantAccessToken.updateMany({
      where: { id: item.id, usedAt: null, expiresAt: { gt: new Date() } },
      data: { usedAt: new Date() },
    });
    if (used.count !== 1) {
      throw new Error("PORTAL_TOKEN_INVALID");
    }
    await tx.tenantAccount.update({
      where: { id: account.id },
      data: { passwordHash },
    });
    await appendAudit(
      {
        dormitoryId: item.tenant.dormitoryId,
        action: "PORTAL_PASSWORD_RESET",
        entityType: "TenantAccount",
        entityId: account.id,
      },
      tx,
    );
    return account.id;
  });
}
