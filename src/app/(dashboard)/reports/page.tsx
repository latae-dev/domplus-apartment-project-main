import Link from "next/link";
import { requireSessionDorm } from "@/lib/authz";
import { formatBaht, formatThaiDateShort } from "@/lib/format";
import { bangkokMonthRange, changeTone } from "@/lib/kpi";
import { getReportSummary, resolveReportPeriod } from "@/lib/reports";
import { th } from "@/lib/i18n/th";
import { ChangeLabel } from "@/components/ui/ChangeLabel";
import { PageHeader } from "@/components/ui/Form";
import { EmptyState, SurfaceCard } from "@/components/ui/SurfaceCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ReportYearChart } from "./report-chart";
import { reportQuerySchema } from "@/lib/schemas";
import { PrintButton } from "@/components/ui/PrintButton";

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const session = await requireSessionDorm();
  const params = reportQuerySchema.parse(await searchParams);
  const period = resolveReportPeriod(params.period);
  const report = await getReportSummary(session.dormitoryId, period);
  const current = bangkokMonthRange(new Date(), 0).period;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageHeader title={th.reports.title} description={th.pageHint.reports} />
        <div className="flex flex-wrap gap-3">
          <PrintButton />
          <form className="flex gap-2" method="get">
            <label className="text-sm" htmlFor="period">
              {th.reports.month}
              <input
                id="period"
                name="period"
                type="month"
                defaultValue={period}
                max={current}
                className="ml-2 rounded-md border border-line px-3 py-2 text-sm"
              />
            </label>
            <button type="submit" className="rounded-md bg-primary-soft px-3 py-2 text-sm text-primary">
              {th.filter}
            </button>
          </form>
          <a
            href={`/api/reports/export?period=${period}`}
            className="rounded-md bg-primary px-4 py-2 text-sm text-white"
          >
            {th.reports.exportCsv}
          </a>
        </div>
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <Kpi label={th.financeCard.incomeTotal} value={formatBaht(report.income)} pct={report.incomeChange} kind="income" />
        <Kpi label={th.financeCard.expenseTotal} value={formatBaht(report.expense)} pct={report.expenseChange} kind="expense" />
        <Kpi label={th.financeCard.profit} value={formatBaht(report.profit)} pct={report.profitChange} kind="profit" />
        <SurfaceCard>
          <p className="text-sm text-ink-secondary">{th.reports.occupancy}</p>
          <p className="mt-1 text-[20px] font-semibold tabular">{report.rooms.occupancyPct}%</p>
          <p className="text-[12px] text-ink-muted">
            {report.rooms.occupied}/{report.rooms.total} · {th.reports.openMaintenance} {report.maintenanceOpen}
          </p>
        </SurfaceCard>
      </div>
      <SurfaceCard>
        <h2 className="mb-3 text-[16px] font-semibold">{th.reports.yearChart}</h2>
        <ReportYearChart chart={report.chart} />
      </SurfaceCard>
      <SurfaceCard>
        <h2 className="mb-3 text-[16px] font-semibold">{th.reports.overdue}</h2>
        {report.overdue.length === 0 ? (
          <EmptyState message={th.reports.emptyOverdue} />
        ) : (
          <ul className="space-y-2 text-sm">
            {report.overdue.map((item) => (
              <li key={item.id} className="flex justify-between gap-3">
                <span>
                  {item.tenantName} · {th.crud.room} {item.roomNumber} · {item.period}
                </span>
                <span className="tabular">{formatBaht(item.amount)}</span>
              </li>
            ))}
          </ul>
        )}
      </SurfaceCard>
      <SurfaceCard>
        <h2 className="mb-3 text-[16px] font-semibold">{th.reports.expiring}</h2>
        {report.expiring.length === 0 ? (
          <EmptyState message={th.reports.emptyExpiring} />
        ) : (
          <ul className="space-y-2 text-sm">
            {report.expiring.map((item) => (
              <li key={item.id}>
                <Link href={`/leases/${item.id}`} className="text-primary">
                  {item.tenantName} · {th.crud.room} {item.roomNumber} · {formatThaiDateShort(item.endDate)}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </SurfaceCard>
      <SurfaceCard>
        <h2 className="mb-3 text-[16px] font-semibold">{th.reports.openMaintenance}</h2>
        {report.openMaintenance.length === 0 ? (
          <EmptyState message={th.reports.emptyMaintenance} />
        ) : (
          <ul className="space-y-2 text-sm">
            {report.openMaintenance.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3">
                <Link href={`/maintenance/${item.id}`} className="text-primary">
                  {item.title} · {th.crud.room} {item.roomNumber}
                </Link>
                <StatusBadge status={item.status} kind="maintenance" />
              </li>
            ))}
          </ul>
        )}
      </SurfaceCard>
    </>
  );
}

function Kpi({
  label,
  value,
  pct,
  kind,
}: {
  label: string;
  value: string;
  pct: number | null;
  kind: "income" | "expense" | "profit";
}) {
  return (
    <SurfaceCard>
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm text-ink-secondary">{label}</p>
        <ChangeLabel pct={pct} tone={changeTone(kind, pct)} />
      </div>
      <p className="mt-1 text-[20px] font-semibold tabular">{value}</p>
    </SurfaceCard>
  );
}
