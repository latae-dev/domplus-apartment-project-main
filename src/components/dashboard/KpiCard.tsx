import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function KpiCard({
  href,
  icon: Icon,
  tone,
  title,
  value,
  unit,
  footer,
}: {
  href: string;
  icon: LucideIcon;
  tone: "green" | "blue" | "orange" | "red";
  title: string;
  value: string;
  unit: string;
  footer: React.ReactNode;
}) {
  const tones = {
    green: { soft: "bg-tone-green-soft", solid: "bg-tone-green-solid" },
    blue: { soft: "bg-tone-blue-soft", solid: "bg-tone-blue-solid" },
    orange: { soft: "bg-tone-orange-soft", solid: "bg-tone-orange-solid" },
    red: { soft: "bg-tone-red-soft", solid: "bg-tone-red-solid" },
  } as const;

  return (
    <Link
      href={href}
        className={cn(
          "block rounded-lg p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-hover",
          tones[tone].soft,
        )}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex size-12 shrink-0 items-center justify-center rounded-md text-white shadow-card",
            tones[tone].solid,
          )}
        >
          <Icon className="size-6" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[14px] text-ink-secondary">{title}</p>
            <ChevronRight className="size-4 text-ink-muted" aria-hidden="true" />
          </div>
          <p className="mt-1 text-[26px] leading-8 font-semibold tabular">
            {value} <span className="text-[16px] font-medium">{unit}</span>
          </p>
        </div>
      </div>
      <div className="mt-4 border-t border-black/5 pt-3 text-[12px] text-ink-secondary">{footer}</div>
    </Link>
  );
}
