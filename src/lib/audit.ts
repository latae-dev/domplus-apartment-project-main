import { Prisma } from "@/generated/prisma";
import { prisma } from "@/lib/db";

type AuditMetadataValue = string | number | boolean | null;
type AuditMetadata = Record<string, AuditMetadataValue>;
type AuditClient = Prisma.TransactionClient | typeof prisma;

const FORBIDDEN_METADATA_KEY = /password|token|secret|email|phone|name|url/i;

function safeMetadata(metadata?: AuditMetadata): Prisma.InputJsonObject | undefined {
  if (!metadata) {
    return undefined;
  }
  return Object.fromEntries(
    Object.entries(metadata).filter(([key]) => !FORBIDDEN_METADATA_KEY.test(key)),
  ) as Prisma.InputJsonObject;
}

export async function appendAudit(
  input: {
    actorId?: string | null;
    dormitoryId?: string | null;
    action: string;
    entityType: string;
    entityId?: string | null;
    metadata?: AuditMetadata;
  },
  client: AuditClient = prisma,
): Promise<void> {
  await client.auditLog.create({
    data: {
      actorId: input.actorId ?? null,
      dormitoryId: input.dormitoryId ?? null,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId ?? null,
      metadata: safeMetadata(input.metadata),
    },
  });
}

export async function listAuditLogs(
  dormitoryId: string,
  input: { action?: string; page: number; pageSize?: number },
) {
  const pageSize = input.pageSize ?? 25;
  const where = {
    dormitoryId,
    action: input.action ? { contains: input.action, mode: "insensitive" as const } : undefined,
  };
  const [items, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      include: { actor: { select: { displayName: true } } },
      orderBy: { createdAt: "desc" },
      skip: (input.page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.auditLog.count({ where }),
  ]);
  return { items, total, pageSize };
}
