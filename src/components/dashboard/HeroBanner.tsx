import { Calendar } from "lucide-react";
import { formatThaiDateLong, formatThaiTime } from "@/lib/format";
import { th } from "@/lib/i18n/th";
import { SurfaceCard } from "@/components/ui/SurfaceCard";

export function HeroBanner({
  now,
  displayName,
  dormitoryName,
}: {
  now: Date;
  displayName: string;
  dormitoryName: string;
}) {
  return (
    <SurfaceCard className="relative overflow-hidden bg-linear-to-r from-surface to-primary-soft/40" padding="p-6 md:p-7">
      <div className="relative z-10 max-w-[60%]">
        <h1 className="text-[28px] leading-9 font-semibold">{th.greeting(displayName)}</h1>
        <p className="mt-2 text-[15px] leading-6 text-ink-secondary">{th.heroBody}</p>
        <p className="mt-4 flex flex-wrap items-center gap-2 text-[14px] text-ink-secondary">
          <Calendar className="size-4" aria-hidden="true" />
          <span>
            {th.today} <strong className="text-ink">{formatThaiDateLong(now)}</strong>
          </span>
          <span>
            {th.timeLabel} {formatThaiTime(now)}
          </span>
        </p>
      </div>
      <img
        src="/images/hero-building.svg"
        alt={th.heroBuildingAlt(dormitoryName)}
        className="pointer-events-none absolute top-0 right-0 hidden h-full w-[40%] object-cover object-right sm:block"
      />
      <div className="pointer-events-none absolute inset-y-0 right-[28%] hidden w-24 bg-linear-to-r from-surface to-transparent sm:block" />
    </SurfaceCard>
  );
}
