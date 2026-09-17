"use client";

import Link from "next/link";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { th } from "@/lib/i18n/th";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import type { DashboardSummary } from "@/types/dashboard";

export function RoomStatusCard({ rooms }: { rooms: DashboardSummary["rooms"] }) {
  const data = [
    { name: th.roomsStatus.occupied, value: rooms.occupied, color: "var(--color-chart-occupied)" },
    { name: th.roomsStatus.vacant, value: rooms.vacant, color: "var(--color-chart-vacant)" },
  ];
  const vacantPct = 100 - rooms.occupancyPct;

  return (
    <SurfaceCard padding="p-6" className="flex h-full flex-col">
      <h2 className="text-[18px] font-semibold">{th.roomsStatus.title}</h2>
      <div className="mt-4 flex flex-1 flex-col items-center gap-4 sm:flex-row">
        <div
          className="relative h-[140px] w-[140px]"
          aria-label={`ห้องทั้งหมด ${rooms.total} ห้อง มีผู้เช่า ${rooms.occupied} ห้อง ว่าง ${rooms.vacant} ห้อง`}
        >
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                innerRadius={46}
                outerRadius={70}
                startAngle={90}
                endAngle={-270}
                stroke="none"
              >
                {data.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[12px] text-ink-muted">{th.roomsStatus.all}</span>
            <span className="text-[20px] font-semibold tabular">{rooms.total} ห้อง</span>
          </div>
        </div>
        <div className="space-y-2 text-[14px]">
          <p>
            <span className="mr-2 inline-block size-2 rounded-full bg-chart-occupied" />
            {th.roomsStatus.occupied} {rooms.occupied} ({rooms.occupancyPct}%)
          </p>
          <p>
            <span className="mr-2 inline-block size-2 rounded-full bg-chart-vacant" />
            {th.roomsStatus.vacant} {rooms.vacant} ({vacantPct}%)
          </p>
        </div>
      </div>
      <Link
        href="/rooms"
        className="mt-4 self-end rounded-md bg-primary-soft px-4 py-2 text-sm font-medium text-primary hover:bg-primary hover:text-white"
      >
        {th.roomsStatus.details} ›
      </Link>
    </SurfaceCard>
  );
}
