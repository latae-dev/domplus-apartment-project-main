"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatBaht, formatThaiMonthShort } from "@/lib/format";
import { th } from "@/lib/i18n/th";

export function ReportYearChart({ chart }: { chart: Array<{ period: string; income: number; expense: number }> }) {
  const data = chart.map((item) => ({ ...item, label: formatThaiMonthShort(item.period) }));
  const max = Math.max(...data.flatMap((item) => [item.income, item.expense]), 0);
  const top = Math.max(10_000, Math.ceil(max / 50_000) * 50_000 || 50_000);

  return (
    <div className="h-64" role="img" aria-label={th.reports.yearChart}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} barGap={2}>
          <CartesianGrid vertical={false} stroke="var(--color-chart-grid)" />
          <XAxis dataKey="label" tick={{ fill: "var(--color-ink-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis
            tickFormatter={(value: number) => value.toLocaleString("en-US")}
            tick={{ fill: "var(--color-ink-muted)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={56}
            domain={[0, top]}
          />
          <Tooltip
            formatter={(value, name) => [
              formatBaht(Number(value)),
              name === "income" ? th.financeCard.income : th.financeCard.expense,
            ]}
          />
          <Bar dataKey="income" fill="var(--color-chart-income)" radius={[4, 4, 0, 0]} maxBarSize={16} />
          <Bar dataKey="expense" fill="var(--color-chart-expense)" radius={[4, 4, 0, 0]} maxBarSize={16} />
        </BarChart>
      </ResponsiveContainer>
      <ul className="sr-only">
        {data.map((item) => (
          <li key={item.period}>
            {item.label}: {th.financeCard.income} {formatBaht(item.income)},{" "}
            {th.financeCard.expense} {formatBaht(item.expense)}
          </li>
        ))}
      </ul>
    </div>
  );
}
