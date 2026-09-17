import { prisma } from "@/lib/db";
import { csvCell, isLeaseExpiring, resolveReportPeriod } from "@/lib/domain";
import { fullTenantName, satangToBaht } from "@/lib/format";
import { bangkokMonthRange, changePct, lastNMonthPeriods, occupancyPct, profit } from "@/lib/kpi";

export type ReportSummary = {
  period: string;
  income: number;
  lastIncome: number;
  expense: number;
  lastExpense: number;
  profit: number;
  lastProfit: number;
  incomeChange: number | null;
  expenseChange: number | null;
  profitChange: number | null;
  rooms: { total: number; occupied: number; vacant: number; occupancyPct: number };
  maintenanceOpen: number;
  chart: Array<{ period: string; income: number; expense: number }>;
  overdue: Array<{ id: string; roomNumber: string; tenantName: string; period: string; amount: number }>;
  expiring: Array<{ id: string; roomNumber: string; tenantName: string; endDate: Date }>;
  openMaintenance: Array<{ id: string; roomNumber: string; title: string; status: "PENDING" | "IN_PROGRESS" }>;
};

async function monthAmount(dormitoryId: string, start: Date, end: Date, kind: "income" | "expense"): Promise<number> {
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
    where: { dormitoryId, spentAt: { gte: start, lt: end } },
  });
  return satangToBaht(result._sum.amount ?? 0);
}

async function groupedFinancialSeries(
  dormitoryId: string,
  periods: string[],
): Promise<Array<{ period: string; income: number; expense: number }>> {
  if (periods.length === 0) {
    return [];
  }
  const start = bangkokMonthRange(new Date(`${periods[0]}-15T00:00:00+07:00`), 0).start;
  const end = bangkokMonthRange(
    new Date(`${periods[periods.length - 1]}-15T00:00:00+07:00`),
    0,
  ).end;
  const [incomeRows, expenseRows] = await Promise.all([
    prisma.$queryRaw<Array<{ period: string; total: bigint }>>`
      SELECT
        to_char(date_trunc('month', p."paidAt" AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Bangkok'), 'YYYY-MM') AS period,
        COALESCE(SUM(p."amount"), 0)::bigint AS total
      FROM "Payment" p
      JOIN "Lease" l ON l."id" = p."leaseId"
      JOIN "Room" r ON r."id" = l."roomId"
      WHERE r."dormitoryId" = ${dormitoryId}
        AND p."status" = 'PAID'
        AND p."paidAt" >= ${start}
        AND p."paidAt" < ${end}
      GROUP BY 1
    `,
    prisma.$queryRaw<Array<{ period: string; total: bigint }>>`
      SELECT
        to_char(date_trunc('month', e."spentAt" AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Bangkok'), 'YYYY-MM') AS period,
        COALESCE(SUM(e."amount"), 0)::bigint AS total
      FROM "Expense" e
      WHERE e."dormitoryId" = ${dormitoryId}
        AND e."spentAt" >= ${start}
        AND e."spentAt" < ${end}
      GROUP BY 1
    `,
  ]);
  const incomes = new Map(incomeRows.map((row) => [row.period, Number(row.total)]));
  const expenses = new Map(expenseRows.map((row) => [row.period, Number(row.total)]));
  return periods.map((itemPeriod) => ({
    period: itemPeriod,
    income: satangToBaht(incomes.get(itemPeriod) ?? 0),
    expense: satangToBaht(expenses.get(itemPeriod) ?? 0),
  }));
}

export { resolveReportPeriod };

export async function getReportSummary(dormitoryId: string, period: string, now = new Date()): Promise<ReportSummary> {
  const selected = bangkokMonthRange(new Date(`${period}-15T00:00:00+07:00`), 0);
  const previous = bangkokMonthRange(selected.start, 1);
  const chartPeriods = lastNMonthPeriods(now, 12);

  const [roomGroups, income, lastIncome, expense, lastExpense, overdue, leases, maintenance, chart] = await Promise.all([
    prisma.room.groupBy({
      by: ["status"],
      where: { dormitoryId },
      _count: { _all: true },
    }),
    monthAmount(dormitoryId, selected.start, selected.end, "income"),
    monthAmount(dormitoryId, previous.start, previous.end, "income"),
    monthAmount(dormitoryId, selected.start, selected.end, "expense"),
    monthAmount(dormitoryId, previous.start, previous.end, "expense"),
    prisma.payment.findMany({
      where: {
        status: { in: ["PENDING", "OVERDUE"] },
        period: { lt: selected.period },
        lease: { room: { dormitoryId } },
      },
      include: { lease: { include: { room: true, tenant: true } } },
      orderBy: { period: "asc" },
    }),
    prisma.lease.findMany({
      where: { status: "ACTIVE", room: { dormitoryId } },
      include: { room: true, tenant: true },
    }),
    prisma.maintenanceRequest.findMany({
      where: { room: { dormitoryId }, status: { in: ["PENDING", "IN_PROGRESS"] } },
      include: { room: true },
      orderBy: { createdAt: "desc" },
    }),
    groupedFinancialSeries(dormitoryId, chartPeriods),
  ]);

  const occupied = roomGroups.find((item) => item.status === "OCCUPIED")?._count._all ?? 0;
  const vacant = roomGroups.find((item) => item.status === "VACANT")?._count._all ?? 0;
  const total = occupied + vacant;
  const net = profit(income, expense);
  const lastNet = profit(lastIncome, lastExpense);

  return {
    period: selected.period,
    income,
    lastIncome,
    expense,
    lastExpense,
    profit: net,
    lastProfit: lastNet,
    incomeChange: changePct(income, lastIncome),
    expenseChange: changePct(expense, lastExpense),
    profitChange: changePct(net, lastNet),
    rooms: { total, occupied, vacant, occupancyPct: occupancyPct(occupied, total) },
    maintenanceOpen: maintenance.length,
    chart,
    overdue: overdue.map((item) => ({
      id: item.id,
      roomNumber: item.lease.room.number,
      tenantName: fullTenantName(item.lease.tenant),
      period: item.period,
      amount: satangToBaht(item.amount),
    })),
    expiring: leases
      .filter((lease) => isLeaseExpiring(lease.endDate, now))
      .map((lease) => ({
        id: lease.id,
        roomNumber: lease.room.number,
        tenantName: fullTenantName(lease.tenant),
        endDate: lease.endDate,
      })),
    openMaintenance: maintenance.map((item) => ({
      id: item.id,
      roomNumber: item.room.number,
      title: item.title,
      status: item.status as "PENDING" | "IN_PROGRESS",
    })),
  };
}

export function reportToCsv(report: ReportSummary): string {
  const lines = [
    ["metric", "value"].map(csvCell).join(","),
    [csvCell("period"), csvCell(report.period)].join(","),
    [csvCell("income"), csvCell(report.income)].join(","),
    [csvCell("expense"), csvCell(report.expense)].join(","),
    [csvCell("profit"), csvCell(report.profit)].join(","),
    [csvCell("occupancyPct"), csvCell(report.rooms.occupancyPct)].join(","),
    "",
    ["overdue_room", "tenant", "period", "amount"].map(csvCell).join(","),
    ...report.overdue.map((item) =>
      [item.roomNumber, item.tenantName, item.period, item.amount].map(csvCell).join(","),
    ),
  ];
  return `${lines.join("\n")}\n`;
}
