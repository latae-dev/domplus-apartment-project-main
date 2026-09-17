"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatBaht, formatThaiMonthShort } from "@/lib/format";
import { changeTone } from "@/lib/kpi";
import { th } from "@/lib/i18n/th";
import { ChangeLabel } from "@/components/ui/ChangeLabel";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import type { DashboardSummary } from "@/types/dashboard";

export function IncomeExpenseCard({ finance }: { finance: DashboardSummary["finance"] }) {
  const data = finance.chart.map((item) => ({
    ...item,
    label: formatThaiMonthShort(item.period),
  }));
  const maxValue = Math.max(...data.flatMap((item) => [item.income, item.expense]), 0);
  const domainTop = Math.max(10_000, Math.ceil(maxValue / 10_000) * 10_000);

  return (
    <SurfaceCard padding="p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[18px] leading-6 font-semibold">{th.financeCard.title}</h2>
          <p className="text-[12px] text-ink-muted">{th.financeCard.chartSubtitle}</p>
        </div>
        <div className="flex items-center gap-4 text-[12px] text-ink-secondary">
          <span className="flex items-center gap-1">
            <span className="size-2 rounded-full bg-chart-income" /> {th.financeCard.income}
          </span>
          <span className="flex items-center gap-1">
            <span className="size-2 rounded-full bg-chart-expense" /> {th.financeCard.expense}
          </span>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="h-56" role="img" aria-label={th.financeCard.chartAria}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} barGap={4}>
              <defs>
                <linearGradient id="incomeBar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-chart-income)" />
                  <stop offset="100%" stopColor="var(--color-chart-income-to)" />
                </linearGradient>
                <linearGradient id="expenseBar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-chart-expense)" />
                  <stop offset="100%" stopColor="var(--color-chart-expense-to)" />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--color-chart-grid)" />
              <XAxis dataKey="label" tick={{ fill: "var(--color-ink-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis
                tickFormatter={(value: number) => value.toLocaleString("en-US")}
                tick={{ fill: "var(--color-ink-muted)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={56}
                domain={[0, domainTop]}
              />
              <Tooltip
                formatter={(value, name) => [
                  formatBaht(Number(value)),
                  name === "income" ? th.financeCard.income : th.financeCard.expense,
                ]}
                labelFormatter={(_, payload) => {
                  const period = payload?.[0]?.payload?.period as string | undefined;
                  return period ? formatThaiMonthShort(period) : "";
                }}
              />
              <Bar dataKey="income" fill="url(#incomeBar)" radius={[4, 4, 0, 0]} maxBarSize={22} />
              <Bar dataKey="expense" fill="url(#expenseBar)" radius={[4, 4, 0, 0]} maxBarSize={22} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <ul className="sr-only">
          {data.map((item) => (
            <li key={item.period}>
              {item.label}: {th.financeCard.income} {formatBaht(item.income)},{" "}
              {th.financeCard.expense} {formatBaht(item.expense)}
            </li>
          ))}
        </ul>
        <div className="space-y-3">
          <SummaryStat
            label={th.financeCard.incomeTotal}
            value={formatBaht(finance.income.value)}
            pct={finance.income.changePct}
            tone={changeTone("income", finance.income.changePct)}
            className="bg-tone-green-soft"
          />
          <SummaryStat
            label={th.financeCard.expenseTotal}
            value={formatBaht(finance.expense.value)}
            pct={finance.expense.changePct}
            tone={changeTone("expense", finance.expense.changePct)}
            className="bg-tone-red-soft"
          />
          <SummaryStat
            label={th.financeCard.profit}
            value={formatBaht(finance.profit.value)}
            pct={finance.profit.changePct}
            tone={changeTone("profit", finance.profit.changePct)}
            className="bg-tone-green-soft"
          />
        </div>
      </div>
    </SurfaceCard>
  );
}

function SummaryStat({
  label,
  value,
  pct,
  tone,
  className,
}: {
  label: string;
  value: string;
  pct: number | null;
  tone: ReturnType<typeof changeTone>;
  className: string;
}) {
  return (
    <div className={`rounded-md p-4 ${className}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-[13px] text-ink-secondary">{label}</p>
        <ChangeLabel pct={pct} tone={tone} />
      </div>
      <p className="mt-1 text-[20px] leading-7 font-semibold tabular">{value}</p>
    </div>
  );
}
