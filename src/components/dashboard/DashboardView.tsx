import { AlertTriangle, CircleDollarSign, Home, Users } from "lucide-react";
import { formatBaht } from "@/lib/format";
import { changeTone } from "@/lib/kpi";
import { th } from "@/lib/i18n/th";
import { ChangeLabel } from "@/components/ui/ChangeLabel";
import { HeroBanner } from "@/components/dashboard/HeroBanner";
import { IncomeExpenseCard } from "@/components/dashboard/IncomeExpenseCard";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { LatestRoomsTable } from "@/components/dashboard/LatestRoomsTable";
import { NotificationsPanel } from "@/components/dashboard/NotificationsPanel";
import { PromoCard } from "@/components/dashboard/PromoCard";
import { QuickMenu } from "@/components/dashboard/QuickMenu";
import { RecentPaymentsList } from "@/components/dashboard/RecentPaymentsList";
import { RoomStatusCard } from "@/components/dashboard/RoomStatusCard";
import type { DashboardSummary } from "@/types/dashboard";
import { CardBoundary } from "@/components/ui/CardBoundary";

export function DashboardView({ summary, now }: { summary: DashboardSummary; now: Date }) {
  return (
    <>
      <CardBoundary>
        <HeroBanner
          now={now}
          displayName={summary.user.displayName}
          dormitoryName={summary.dormitory.name}
        />
      </CardBoundary>
      <CardBoundary>
        <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        <KpiCard
          href="/rooms"
          icon={Home}
          tone="green"
          title={th.kpi.rooms}
          value={String(summary.rooms.total)}
          unit={th.kpi.roomsUnit}
          footer={
            <span>
              {th.kpi.roomsVacant} {summary.rooms.vacant} {th.kpi.roomsUnit} | {th.kpi.roomsOccupied}{" "}
              {summary.rooms.occupied} {th.kpi.roomsUnit}
            </span>
          }
        />
        <KpiCard
          href="/tenants"
          icon={Users}
          tone="blue"
          title={th.kpi.tenants}
          value={String(summary.tenants.total)}
          unit={th.kpi.tenantsUnit}
          footer={
            <span>
              {th.kpi.male} {summary.tenants.male} {th.kpi.tenantsUnit} | {th.kpi.female}{" "}
              {summary.tenants.female} {th.kpi.tenantsUnit}
            </span>
          }
        />
        <KpiCard
          href="/finance"
          icon={CircleDollarSign}
          tone="orange"
          title={th.kpi.income}
          value={formatBaht(summary.finance.income.value)}
          unit=""
          footer={
            <ChangeLabel
              pct={summary.finance.income.changePct}
              tone={changeTone("income", summary.finance.income.changePct)}
              suffix={th.kpi.vsLastMonth}
            />
          }
        />
        <KpiCard
          href="/maintenance"
          icon={AlertTriangle}
          tone="red"
          title={th.kpi.maintenance}
          value={String(summary.maintenance.open)}
          unit={th.kpi.maintenanceUnit}
          footer={
            <span>
              {th.kpi.inProgress} {summary.maintenance.inProgress} | {th.kpi.pending}{" "}
              {summary.maintenance.pending}
            </span>
          }
        />
        </div>
      </CardBoundary>
      <CardBoundary>
        <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <IncomeExpenseCard finance={summary.finance} />
          <RoomStatusCard rooms={summary.rooms} />
        </div>
      </CardBoundary>
      <CardBoundary>
        <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <LatestRoomsTable rooms={summary.latestRooms} />
          <RecentPaymentsList payments={summary.recentPayments} />
        </div>
      </CardBoundary>
    </>
  );
}

export function DashboardRail({ summary, now }: { summary: DashboardSummary; now: Date }) {
  return (
    <>
      <NotificationsPanel notifications={summary.notifications} now={now} />
      <QuickMenu />
      <PromoCard />
    </>
  );
}
