import { Prisma, type PaymentStatus, type UserRole } from "@/generated/prisma";
import { prisma } from "@/lib/db";
import { assertCanDeleteRecords, effectivePaymentStatus, shouldNotifyPaymentReceived } from "@/lib/domain";
import { bahtToSatang, satangToBaht } from "@/lib/format";
import { bangkokMonthRange } from "@/lib/kpi";
import { notifyPaymentReceived } from "@/lib/notifications";
import { appendAudit } from "@/lib/audit";

function rethrowPaymentConflict(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    throw new Error("PAYMENT_PERIOD_EXISTS");
  }
  throw error;
}

export async function listPayments(dormitoryId: string, filters: { status?: PaymentStatus }) {
  const now = new Date();
  const payments = await prisma.payment.findMany({
    where: {
      lease: { room: { dormitoryId } },
      status: filters.status,
    },
    include: { lease: { include: { room: true, tenant: true } } },
    orderBy: [{ paidAt: "desc" }, { period: "desc" }],
  });

  return payments.map((payment) => ({
    ...payment,
    status: effectivePaymentStatus(payment.status, payment.period, now),
  }));
}

export async function syncOverduePayments(dormitoryId: string, now = new Date()): Promise<number> {
  const currentPeriod = bangkokMonthRange(now, 0).period;
  const result = await prisma.payment.updateMany({
    where: {
      status: "PENDING",
      period: { lt: currentPeriod },
      lease: { room: { dormitoryId } },
    },
    data: { status: "OVERDUE" },
  });
  return result.count;
}

export async function getPayment(dormitoryId: string, id: string) {
  return prisma.payment.findFirst({
    where: { id, lease: { room: { dormitoryId } } },
    include: { lease: { include: { room: true, tenant: true } } },
  });
}

export async function createPayment(
  dormitoryId: string,
  actorId: string,
  input: { leaseId: string; amountBaht: number; period: string; status: PaymentStatus },
) {
  const lease = await prisma.lease.findFirst({
    where: { id: input.leaseId, room: { dormitoryId } },
    include: { room: true },
  });
  if (!lease) {
    throw new Error("NOT_FOUND");
  }
  if (lease.status !== "ACTIVE") {
    throw new Error("LEASE_NOT_ACTIVE");
  }

  const paidAt = input.status === "PAID" ? new Date() : null;
  const existing = await prisma.payment.findUnique({
    where: { leaseId_period: { leaseId: lease.id, period: input.period } },
  });
  if (existing) {
    throw new Error("PAYMENT_PERIOD_EXISTS");
  }
  let payment;
  try {
    payment = await prisma.$transaction(async (tx) => {
      const created = await tx.payment.create({
        data: {
          leaseId: lease.id,
          amount: bahtToSatang(input.amountBaht),
          period: input.period,
          status: input.status,
          paidAt,
        },
      });
      await appendAudit(
        {
          actorId,
          dormitoryId,
          action: "PAYMENT_CREATED",
          entityType: "Payment",
          entityId: created.id,
          metadata: { status: created.status, amount: created.amount, period: created.period },
        },
        tx,
      );
      return created;
    });
  } catch (error) {
    rethrowPaymentConflict(error);
  }

  if (shouldNotifyPaymentReceived(null, input.status)) {
    await notifyPaymentReceived({
      dormitoryId,
      roomNumber: lease.room.number,
      amountBaht: input.amountBaht,
    });
  }

  return payment;
}

export async function updatePayment(
  dormitoryId: string,
  actorId: string,
  id: string,
  input: { amountBaht: number; period: string; status: PaymentStatus },
) {
  const payment = await prisma.payment.findFirst({
    where: { id, lease: { room: { dormitoryId } } },
    include: { lease: { include: { room: true } } },
  });
  if (!payment) {
    throw new Error("NOT_FOUND");
  }
  if (payment.status === "PAID") {
    throw new Error("PAYMENT_LOCKED");
  }
  const duplicate = await prisma.payment.findFirst({
    where: {
      leaseId: payment.leaseId,
      period: input.period,
      id: { not: id },
    },
  });
  if (duplicate) {
    throw new Error("PAYMENT_PERIOD_EXISTS");
  }

  let next;
  try {
    next = await prisma.$transaction(async (tx) => {
      const updated = await tx.payment.update({
        where: { id },
        data: {
          amount: bahtToSatang(input.amountBaht),
          period: input.period,
          status: input.status,
          paidAt: input.status === "PAID" ? new Date() : null,
        },
      });
      await appendAudit(
        {
          actorId,
          dormitoryId,
          action: "PAYMENT_UPDATED",
          entityType: "Payment",
          entityId: id,
          metadata: { status: updated.status, amount: updated.amount, period: updated.period },
        },
        tx,
      );
      return updated;
    });
  } catch (error) {
    rethrowPaymentConflict(error);
  }

  if (shouldNotifyPaymentReceived(payment.status, input.status)) {
    await notifyPaymentReceived({
      dormitoryId,
      roomNumber: payment.lease.room.number,
      amountBaht: satangToBaht(next.amount),
    });
  }

  return next;
}

export async function listExpenses(dormitoryId: string) {
  return prisma.expense.findMany({
    where: { dormitoryId },
    orderBy: { spentAt: "desc" },
  });
}

export async function getExpense(dormitoryId: string, id: string) {
  return prisma.expense.findFirst({ where: { id, dormitoryId } });
}

export async function createExpense(
  dormitoryId: string,
  actorId: string,
  input: { category: string; amountBaht: number; spentAt: Date; note?: string | null },
) {
  return prisma.$transaction(async (tx) => {
    const expense = await tx.expense.create({
      data: {
        dormitoryId,
        category: input.category.trim(),
        amount: bahtToSatang(input.amountBaht),
        spentAt: input.spentAt,
        note: input.note?.trim() || null,
      },
    });
    await appendAudit(
      {
        actorId,
        dormitoryId,
        action: "EXPENSE_CREATED",
        entityType: "Expense",
        entityId: expense.id,
        metadata: { amount: expense.amount },
      },
      tx,
    );
    return expense;
  });
}

export async function updateExpense(
  dormitoryId: string,
  actorId: string,
  id: string,
  input: { category: string; amountBaht: number; spentAt: Date; note?: string | null },
) {
  const expense = await prisma.expense.findFirst({ where: { id, dormitoryId } });
  if (!expense) {
    throw new Error("NOT_FOUND");
  }
  return prisma.$transaction(async (tx) => {
    const updated = await tx.expense.update({
      where: { id },
      data: {
        category: input.category.trim(),
        amount: bahtToSatang(input.amountBaht),
        spentAt: input.spentAt,
        note: input.note?.trim() || null,
      },
    });
    await appendAudit(
      {
        actorId,
        dormitoryId,
        action: "EXPENSE_UPDATED",
        entityType: "Expense",
        entityId: id,
        metadata: { amount: updated.amount },
      },
      tx,
    );
    return updated;
  });
}

export async function deleteExpense(
  dormitoryId: string,
  actorId: string,
  id: string,
  role: UserRole,
) {
  assertCanDeleteRecords(role);
  const expense = await prisma.expense.findFirst({ where: { id, dormitoryId } });
  if (!expense) {
    throw new Error("NOT_FOUND");
  }
  await prisma.$transaction(async (tx) => {
    await tx.expense.delete({ where: { id } });
    await appendAudit(
      {
        actorId,
        dormitoryId,
        action: "EXPENSE_DELETED",
        entityType: "Expense",
        entityId: id,
      },
      tx,
    );
  });
}
