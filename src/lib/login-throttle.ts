import { createHash } from "node:crypto";
import { Prisma } from "@/generated/prisma";
import { prisma } from "@/lib/db";
import { appendAudit } from "@/lib/audit";

const WINDOW_MS = 15 * 60 * 1000;
const BLOCK_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const RETENTION_MS = 24 * 60 * 60 * 1000;

function keyHash(kind: "email" | "ip", value: string): string {
  return createHash("sha256")
    .update(`${kind}:${value.trim().toLowerCase()}`)
    .digest("hex");
}

function throttleKeys(email: string, ip: string): string[] {
  return [keyHash("email", email), keyHash("ip", ip || "unknown")];
}

export async function isLoginBlocked(email: string, ip: string, now = new Date()): Promise<boolean> {
  const rows = await prisma.loginThrottle.findMany({
    where: {
      keyHash: { in: throttleKeys(email, ip) },
      blockedUntil: { gt: now },
    },
    select: { keyHash: true },
  });
  return rows.length > 0;
}

async function recordKeyFailure(hash: string, now: Date): Promise<void> {
  await prisma.$transaction(
    async (tx) => {
      const current = await tx.loginThrottle.findUnique({ where: { keyHash: hash } });
      const windowExpired =
        current !== null && now.getTime() - current.windowStartedAt.getTime() >= WINDOW_MS;
      const reset = current === null || windowExpired;
      const attempts = current === null || reset ? 1 : current.attempts + 1;
      await tx.loginThrottle.upsert({
        where: { keyHash: hash },
        create: {
          keyHash: hash,
          attempts,
          windowStartedAt: now,
          blockedUntil:
            attempts >= MAX_ATTEMPTS ? new Date(now.getTime() + BLOCK_MS) : null,
        },
        update: {
          attempts,
          windowStartedAt: reset || current === null ? now : current.windowStartedAt,
          blockedUntil:
            attempts >= MAX_ATTEMPTS
              ? new Date(now.getTime() + BLOCK_MS)
              : (current?.blockedUntil ?? null),
        },
      });
      if (attempts === MAX_ATTEMPTS) {
        await appendAudit(
          {
            action: "LOGIN_LOCKED",
            entityType: "LoginThrottle",
            entityId: hash,
            metadata: { attempts },
          },
          tx,
        );
      }
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );
}

export async function recordLoginFailure(email: string, ip: string, now = new Date()): Promise<void> {
  for (const hash of throttleKeys(email, ip)) {
    await recordKeyFailure(hash, now);
  }
}

export async function clearLoginThrottle(email: string, ip: string, now = new Date()): Promise<void> {
  await prisma.loginThrottle.deleteMany({
    where: { keyHash: { in: throttleKeys(email, ip) } },
  });
  await prisma.loginThrottle.deleteMany({
    where: { updatedAt: { lt: new Date(now.getTime() - RETENTION_MS) } },
  });
}
