import { afterAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@/generated/prisma";

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
const db = testDatabaseUrl
  ? new PrismaClient({ datasourceUrl: testDatabaseUrl })
  : null;

describe.skipIf(!db)("database integrity", () => {
  const suffix = `${Date.now()}_${Math.random().toString(16).slice(2)}`;
  const dormitoryId = `it_dorm_${suffix}`;
  const roomId = `it_room_${suffix}`;
  const tenantId = `it_tenant_${suffix}`;

  afterAll(async () => {
    if (!db) return;
    await db.payment.deleteMany({ where: { lease: { roomId } } });
    await db.lease.deleteMany({ where: { roomId } });
    await db.tenant.deleteMany({ where: { id: tenantId } });
    await db.room.deleteMany({ where: { id: roomId } });
    await db.dormitory.deleteMany({ where: { id: dormitoryId } });
    await db.$disconnect();
  });

  it("allows only one active lease per room and one payment per period", async () => {
    if (!db) return;
    await db.dormitory.create({ data: { id: dormitoryId, name: "Integration dorm" } });
    await db.room.create({
      data: {
        id: roomId,
        dormitoryId,
        number: "IT-1",
        floor: 1,
        monthlyRent: 350000,
      },
    });
    await db.tenant.create({
      data: {
        id: tenantId,
        dormitoryId,
        title: "นาย",
        firstName: "ทดสอบ",
        lastName: "ระบบ",
      },
    });
    const createLease = (id: string) =>
      db.lease.create({
        data: {
          id,
          roomId,
          tenantId,
          startDate: new Date("2026-01-01"),
          endDate: new Date("2026-12-31"),
          rent: 350000,
          deposit: 350000,
          status: "ACTIVE",
        },
      });
    const results = await Promise.allSettled([
      createLease(`it_lease_a_${suffix}`),
      createLease(`it_lease_b_${suffix}`),
    ]);
    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    const lease = await db.lease.findFirstOrThrow({ where: { roomId } });
    await db.payment.create({
      data: {
        id: `it_payment_a_${suffix}`,
        leaseId: lease.id,
        amount: 350000,
        period: "2026-09",
      },
    });
    await expect(
      db.payment.create({
        data: {
          id: `it_payment_b_${suffix}`,
          leaseId: lease.id,
          amount: 350000,
          period: "2026-09",
        },
      }),
    ).rejects.toMatchObject({ code: "P2002" });
  });
});
