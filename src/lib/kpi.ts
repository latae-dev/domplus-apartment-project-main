export type ChangeKind = "income" | "expense" | "profit";
export type ChangeTone = "good" | "bad" | "neutral";

export function occupancyPct(occupied: number, total: number): number {
  if (total === 0) {
    return 0;
  }
  return Math.round((occupied / total) * 100);
}

export function changePct(current: number, previous: number): number | null {
  if (previous === 0) {
    return null;
  }
  return Math.round(((current - previous) / previous) * 100);
}

export function profit(income: number, expense: number): number {
  return income - expense;
}

export function changeTone(kind: ChangeKind, pct: number | null): ChangeTone {
  if (pct === null || pct === 0) {
    return "neutral";
  }
  const rose = pct > 0;
  if (kind === "expense") {
    return rose ? "bad" : "good";
  }
  return rose ? "good" : "bad";
}

export function bangkokMonthRange(
  now: Date,
  monthsAgo = 0,
): { start: Date; end: Date; period: string } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(now);
  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const shifted = new Date(Date.UTC(year, month - 1 - monthsAgo, 1));
  const y = shifted.getUTCFullYear();
  const m = shifted.getUTCMonth() + 1;
  const period = `${y}-${String(m).padStart(2, "0")}`;
  const start = new Date(`${period}-01T00:00:00+07:00`);
  const next = new Date(Date.UTC(y, m, 1));
  const nextPeriod = `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, "0")}`;
  const end = new Date(`${nextPeriod}-01T00:00:00+07:00`);
  return { start, end, period };
}

export function lastThreeMonthPeriods(now: Date): string[] {
  return lastNMonthPeriods(now, 3);
}

export function lastNMonthPeriods(now: Date, count: number): string[] {
  const n = Math.max(1, count);
  return Array.from({ length: n }, (_, index) => bangkokMonthRange(now, n - 1 - index).period);
}
