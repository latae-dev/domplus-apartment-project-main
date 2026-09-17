import { cn } from "@/lib/utils";
import { formatChangePct } from "@/lib/format";
import type { ChangeTone } from "@/lib/kpi";

export function ChangeLabel({
  pct,
  tone,
  suffix,
}: {
  pct: number | null;
  tone: ChangeTone;
  suffix?: string;
}) {
  const color =
    tone === "good" ? "text-tone-green-solid" : tone === "bad" ? "text-tone-red-solid" : "text-ink-muted";
  return (
    <span className={cn("text-[12px] font-medium", color)}>
      {formatChangePct(pct)}
      {suffix ? <span className="ml-1 text-ink-muted">{suffix}</span> : null}
    </span>
  );
}
