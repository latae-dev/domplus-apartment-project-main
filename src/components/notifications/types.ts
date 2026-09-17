import { AlertTriangle, CircleDollarSign, FileText, Wrench } from "lucide-react";
import type { NotificationType } from "@/generated/prisma";
import type { DashboardSummary } from "@/types/dashboard";

export type NotificationListItem = DashboardSummary["notifications"][number];

export const NOTIFICATION_ICONS: Record<
  NotificationType,
  { icon: typeof Wrench; className: string }
> = {
  MAINTENANCE_NEW: { icon: Wrench, className: "bg-tone-red-solid" },
  PAYMENT_RECEIVED: { icon: CircleDollarSign, className: "bg-tone-green-solid" },
  LEASE_EXPIRING: { icon: FileText, className: "bg-tone-blue-solid" },
  ROOM_AVAILABLE: { icon: AlertTriangle, className: "bg-tone-orange-solid" },
};
