import type { PaymentStatus, RoomStatus, UserRole } from "@/generated/prisma";
import { bangkokMonthRange } from "@/lib/kpi";

export function canCreateActiveLease(
  roomStatus: RoomStatus,
  hasActiveLease: boolean,
): boolean {
  return roomStatus === "VACANT" && !hasActiveLease;
}

export function canDeleteRoom(roomStatus: RoomStatus, leaseCount: number): boolean {
  return roomStatus === "VACANT" && leaseCount === 0;
}

export function canDeleteTenant(activeLeaseCount: number): boolean {
  return activeLeaseCount === 0;
}

export function occupancyAfterEndingActiveLease(remainingActiveCount: number): RoomStatus {
  return remainingActiveCount === 0 ? "VACANT" : "OCCUPIED";
}

export function isLeaseExpiring(endDate: Date, now: Date, withinDays = 30): boolean {
  const remainingMs = endDate.getTime() - now.getTime();
  return remainingMs > 0 && remainingMs <= withinDays * 24 * 60 * 60 * 1000;
}

export function daysUntil(endDate: Date, now: Date): number {
  return Math.ceil((endDate.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
}

export function effectivePaymentStatus(
  status: PaymentStatus,
  period: string,
  now: Date,
): PaymentStatus {
  if (status === "PAID") {
    return "PAID";
  }
  const currentPeriod = bangkokMonthRange(now, 0).period;
  if ((status === "PENDING" || status === "OVERDUE") && period < currentPeriod) {
    return "OVERDUE";
  }
  return status === "OVERDUE" ? "PENDING" : status;
}

export function shouldNotifyPaymentReceived(
  previous: PaymentStatus | null,
  next: PaymentStatus,
): boolean {
  return next === "PAID" && previous !== "PAID";
}

export function leaseExpiringHref(leaseId: string): string {
  return `/leases/${leaseId}`;
}

export function canAccessDormitory(memberDormitoryIds: readonly string[], targetId: string): boolean {
  return memberDormitoryIds.includes(targetId);
}

export function canManageDorm(role: UserRole): boolean {
  return role === "OWNER";
}

export function canDeleteRecords(role: UserRole): boolean {
  return role === "OWNER" || role === "MANAGER";
}

export function canDeleteMessage(role: UserRole, authorId: string, userId: string): boolean {
  return authorId === userId || canDeleteRecords(role);
}

export function wouldRemoveLastOwner(
  currentRole: UserRole,
  nextRole: UserRole | null,
  ownerCount: number,
): boolean {
  return currentRole === "OWNER" && nextRole !== "OWNER" && ownerCount <= 1;
}

export function assertCanManageDorm(role: UserRole): void {
  if (!canManageDorm(role)) {
    throw new Error("FORBIDDEN_ROLE");
  }
}

export function assertCanDeleteRecords(role: UserRole): void {
  if (!canDeleteRecords(role)) {
    throw new Error("FORBIDDEN_ROLE");
  }
}

export function remainingUnread(unread: number, markedCount: number): number {
  return Math.max(0, unread - Math.max(0, markedCount));
}

export function isReportPeriod(value: string): boolean {
  return /^\d{4}-\d{2}$/.test(value);
}

export function resolveReportPeriod(raw: string | undefined, now = new Date()): string {
  if (raw && isReportPeriod(raw)) {
    return raw;
  }
  return bangkokMonthRange(now, 0).period;
}

export function csvCell(value: string | number): string {
  const text = String(value);
  if (/[",\n]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
}
