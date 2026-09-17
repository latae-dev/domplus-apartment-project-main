const TIME_ZONE = "Asia/Bangkok";
const TH_LOCALE = "th-TH";

export function satangToBaht(satang: number): number {
  return Math.trunc(satang / 100);
}

export function bahtToSatang(baht: number): number {
  return Math.round(baht * 100);
}

export function fullTenantName(tenant: {
  title: string;
  firstName: string;
  lastName: string;
}): string {
  return `${tenant.title}${tenant.firstName} ${tenant.lastName}`;
}

export function formatBaht(baht: number): string {
  return `฿ ${baht.toLocaleString("en-US")}`;
}

export function formatBahtText(baht: number): string {
  return `${baht.toLocaleString("en-US")} บาท`;
}

export function formatRent(baht: number): string {
  return `${baht.toLocaleString("en-US")} บาท/เดือน`;
}

export function formatThaiDateLong(date: Date): string {
  return new Intl.DateTimeFormat(TH_LOCALE, {
    timeZone: TIME_ZONE,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatThaiDateShort(date: Date): string {
  return new Intl.DateTimeFormat(TH_LOCALE, {
    timeZone: TIME_ZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatThaiTime(date: Date): string {
  const time = new Intl.DateTimeFormat(TH_LOCALE, {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
  return `${time} น.`;
}

export function formatThaiMonthShort(period: string): string {
  const [year, month] = period.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, 15, 4, 0, 0));
  return new Intl.DateTimeFormat(TH_LOCALE, {
    timeZone: TIME_ZONE,
    month: "short",
  }).format(date);
}

export function formatRelativeTh(date: Date, now: Date): string {
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60_000);

  if (diffMinutes < 1) {
    return "เมื่อสักครู่";
  }
  if (diffMinutes < 60) {
    return `${diffMinutes} นาทีที่แล้ว`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} ชม.ที่แล้ว`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays <= 7) {
    return `${diffDays} วันที่แล้ว`;
  }

  return formatThaiDateShort(date);
}

export function formatChangePct(changePct: number | null): string {
  if (changePct === null) {
    return "—";
  }
  if (changePct > 0) {
    return `↑ ${changePct}%`;
  }
  if (changePct < 0) {
    return `↓ ${Math.abs(changePct)}%`;
  }
  return "0%";
}

const TITLE_PATTERN = /^(น\.ส\.|นางสาว|นาง|นาย)\s*/;

export function stripThaiTitle(name: string): string {
  return name.replace(TITLE_PATTERN, "").trim();
}

export function initialsFromName(name: string): string {
  const stripped = stripThaiTitle(name);
  return stripped.charAt(0) || "?";
}
