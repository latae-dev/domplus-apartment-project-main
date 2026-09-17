import type { Gender, UserRole } from "@/generated/prisma";
import { appendAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { assertCanDeleteRecords, canDeleteTenant } from "@/lib/domain";

function tenantWhere(dormitoryId: string, filters: { q?: string; gender?: Gender }) {
  return {
    dormitoryId,
    gender: filters.gender,
    AND: [
      filters.q
        ? {
            OR: [
              { firstName: { contains: filters.q, mode: "insensitive" as const } },
              { lastName: { contains: filters.q, mode: "insensitive" as const } },
            ],
          }
        : {},
    ],
  };
}

export async function listTenants(
  dormitoryId: string,
  filters: { q?: string; gender?: Gender },
) {
  return prisma.tenant.findMany({
    where: tenantWhere(dormitoryId, filters),
    include: {
      leases: {
        where: { room: { dormitoryId } },
        include: { room: true },
        orderBy: { startDate: "desc" },
      },
    },
    orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
  });
}

export async function listSelectableTenants(dormitoryId: string) {
  return prisma.tenant.findMany({
    where: tenantWhere(dormitoryId, {}),
    orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
  });
}

export async function getTenant(dormitoryId: string, id: string) {
  return prisma.tenant.findFirst({
    where: { id, dormitoryId },
    include: {
      account: true,
      leases: {
        where: { room: { dormitoryId } },
        include: { room: true },
        orderBy: { startDate: "desc" },
      },
    },
  });
}

export async function createTenant(
  dormitoryId: string,
  input: {
    title: string;
    firstName: string;
    lastName: string;
    gender: Gender;
    phone?: string | null;
  },
) {
  return prisma.tenant.create({
    data: {
      dormitoryId,
      title: input.title,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      gender: input.gender,
      phone: input.phone?.trim() || null,
    },
  });
}

export async function updateTenant(
  dormitoryId: string,
  id: string,
  input: {
    title: string;
    firstName: string;
    lastName: string;
    gender: Gender;
    phone?: string | null;
  },
) {
  const existing = await getTenant(dormitoryId, id);
  if (!existing) {
    throw new Error("NOT_FOUND");
  }
  return prisma.tenant.update({
    where: { id },
    data: {
      title: input.title,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      gender: input.gender,
      phone: input.phone?.trim() || null,
    },
  });
}

export async function deleteTenant(
  dormitoryId: string,
  actorId: string,
  id: string,
  role: UserRole,
) {
  assertCanDeleteRecords(role);
  const tenant = await getTenant(dormitoryId, id);
  if (!tenant) {
    throw new Error("NOT_FOUND");
  }
  if (!canDeleteTenant(tenant.leases.length)) {
    throw new Error("TENANT_HAS_ACTIVE_LEASE");
  }
  await prisma.$transaction(async (tx) => {
    await tx.tenant.delete({ where: { id } });
    await appendAudit(
      {
        actorId,
        dormitoryId,
        action: "TENANT_DELETED",
        entityType: "Tenant",
        entityId: id,
      },
      tx,
    );
  });
}
