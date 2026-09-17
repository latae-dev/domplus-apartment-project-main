import { cache } from "react";
import { ForbiddenError } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { fullTenantName, satangToBaht } from "@/lib/format";
import { bangkokMonthRange, changePct, lastThreeMonthPeriods, occupancyPct, profit } from "@/lib/kpi";
import type { DashboardSummary } from "@/types/dashboard";

export { ForbiddenError };

async function monthAmount(
  dormitoryId: string,
  start: Date,
  end: Date,
  kind: "income" | "expense",
): Promise<number> {
  if (kind === "income") {
    const result = await prisma.payment.aggregate({
      _sum: { amount: true },
      where: {
        status: "PAID",
        paidAt: { gte: start, lt: end },
        lease: { room: { dormitoryId } },
      },
    });
    return satangToBaht(result._sum.amount ?? 0);
  }

  const result = await prisma.expense.aggregate({
    _sum: { amount: true },
    where: {
      dormitoryId,
      spentAt: { gte: start, lt: end },
    },
  });
  return satangToBaht(result._sum.amount ?? 0);
}

export const getDashboardSummary = cache(
  async ({
    userId,
    dormitoryId,
  }: {
    userId: string;
    dormitoryId: string;
  }): Promise<DashboardSummary> => {
    const membership = await prisma.dormitoryMember.findUnique({
      where: { userId_dormitoryId: { userId, dormitoryId } },
      include: {
        user: true,
        dormitory: true,
      },
    });

    if (!membership) {
      throw new ForbiddenError();
    }

    const now = new Date();
    const thisMonth = bangkokMonthRange(now, 0);
    const lastMonth = bangkokMonthRange(now, 1);
    const chartPeriods = lastThreeMonthPeriods(now);

    const [
      roomGroups,
      activeLeases,
      income,
      lastIncome,
      expense,
      lastExpense,
      maintenanceGroups,
      latestRooms,
      recentPayments,
      notifications,
      unreadNotifications,
    ] = await Promise.all([
      prisma.room.groupBy({
        by: ["status"],
        where: { dormitoryId },
        _count: { _all: true },
      }),
      prisma.lease.findMany({
        where: { status: "ACTIVE", room: { dormitoryId } },
        select: {
          tenant: { select: { id: true, gender: true } },
        },
      }),
      monthAmount(dormitoryId, thisMonth.start, thisMonth.end, "income"),
      monthAmount(dormitoryId, lastMonth.start, lastMonth.end, "income"),
      monthAmount(dormitoryId, thisMonth.start, thisMonth.end, "expense"),
      monthAmount(dormitoryId, lastMonth.start, lastMonth.end, "expense"),
      prisma.maintenanceRequest.groupBy({
        by: ["status"],
        where: { room: { dormitoryId } },
        _count: { _all: true },
      }),
      prisma.room.findMany({
        where: { dormitoryId },
        orderBy: { updatedAt: "desc" },
        take: 5,
        include: {
          leases: {
            where: { status: "ACTIVE" },
            take: 1,
            include: { tenant: true },
          },
        },
      }),
      prisma.payment.findMany({
        where: { status: "PAID", lease: { room: { dormitoryId } } },
        orderBy: { paidAt: "desc" },
        take: 5,
        include: {
          lease: {
            include: { room: true, tenant: true },
          },
        },
      }),
      prisma.notification.findMany({
        where: { dormitoryId },
        orderBy: { createdAt: "desc" },
        take: 4,
      }),
      prisma.notification.count({
        where: { dormitoryId, readAt: null },
      }),
    ]);

    const occupied = roomGroups.find((group) => group.status === "OCCUPIED")?._count._all ?? 0;
    const vacant = roomGroups.find((group) => group.status === "VACANT")?._count._all ?? 0;
    const totalRooms = occupied + vacant;

    const uniqueTenants = new Map(
      activeLeases.map((lease) => [lease.tenant.id, lease.tenant.gender]),
    );
    let male = 0;
    let female = 0;
    for (const gender of uniqueTenants.values()) {
      if (gender === "MALE") male += 1;
      if (gender === "FEMALE") female += 1;
    }

    const pending = maintenanceGroups.find((group) => group.status === "PENDING")?._count._all ?? 0;
    const inProgress =
      maintenanceGroups.find((group) => group.status === "IN_PROGRESS")?._count._all ?? 0;

    const chart = await Promise.all(
      chartPeriods.map(async (period) => {
        const range = bangkokMonthRange(new Date(`${period}-15T00:00:00+07:00`), 0);
        const [periodIncome, periodExpense] = await Promise.all([
          monthAmount(dormitoryId, range.start, range.end, "income"),
          monthAmount(dormitoryId, range.start, range.end, "expense"),
        ]);
        return { period, income: periodIncome, expense: periodExpense };
      }),
    );

    const profitValue = profit(income, expense);
    const lastProfit = profit(lastIncome, lastExpense);

    return {
      dormitory: {
        id: membership.dormitory.id,
        name: membership.dormitory.name,
        plan: membership.dormitory.plan,
      },
      user: {
        displayName: membership.user.displayName,
        role: membership.role,
        avatarUrl: membership.user.avatarUrl,
      },
      unreadNotifications,
      rooms: {
        total: totalRooms,
        occupied,
        vacant,
        occupancyPct: occupancyPct(occupied, totalRooms),
      },
      tenants: {
        total: uniqueTenants.size,
        male,
        female,
      },
      finance: {
        income: { value: income, changePct: changePct(income, lastIncome) },
        expense: { value: expense, changePct: changePct(expense, lastExpense) },
        profit: { value: profitValue, changePct: changePct(profitValue, lastProfit) },
        chart,
      },
      maintenance: {
        open: pending + inProgress,
        inProgress,
        pending,
      },
      latestRooms: latestRooms.map((room) => {
        const lease = room.leases[0];
        return {
          id: room.id,
          number: room.number,
          floor: room.floor,
          monthlyRent: satangToBaht(room.monthlyRent),
          status: room.status,
          coverImageUrl: room.coverImageUrl,
          tenantName: lease ? fullTenantName(lease.tenant) : null,
          leaseEndDate: lease ? lease.endDate.toISOString() : null,
        };
      }),
      recentPayments: recentPayments.map((payment) => ({
        id: payment.id,
        tenantName: fullTenantName(payment.lease.tenant),
        avatarUrl: payment.lease.tenant.avatarUrl,
        roomNumber: payment.lease.room.number,
        amount: satangToBaht(payment.amount),
        status: payment.status,
        paidAt: payment.paidAt?.toISOString() ?? "",
      })),
      notifications: notifications.map((item) => ({
        id: item.id,
        type: item.type,
        title: item.title,
        body: item.body,
        href: item.href,
        readAt: item.readAt?.toISOString() ?? null,
        createdAt: item.createdAt.toISOString(),
      })),
    };
  },
);
