import type { LeaseStatus, MaintenanceStatus, PaymentStatus, RoomStatus } from "@/generated/prisma";
import { cn } from "@/lib/utils";
import { th } from "@/lib/i18n/th";

type Status = RoomStatus | PaymentStatus | LeaseStatus | MaintenanceStatus;

const styles: Record<Status, string> = {
  OCCUPIED: "bg-tone-green-soft text-primary",
  VACANT: "bg-tone-blue-soft text-tone-blue-solid",
  PAID: "bg-tone-green-soft text-primary",
  PENDING: "bg-tone-orange-soft text-tone-orange-solid",
  OVERDUE: "bg-tone-red-soft text-tone-red-solid",
  ACTIVE: "bg-tone-green-soft text-primary",
  ENDED: "bg-tone-gray-soft text-tone-gray-solid",
  CANCELLED: "bg-tone-red-soft text-tone-red-solid",
  IN_PROGRESS: "bg-tone-orange-soft text-tone-orange-solid",
  DONE: "bg-tone-green-soft text-primary",
};

export function StatusBadge({
  status,
  kind,
}: {
  status: Status;
  kind?: "maintenance";
}) {
  const label =
    kind === "maintenance" && status === "PENDING" ? th.status.WAITING : th.status[status];
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-[12px] font-medium",
        styles[status],
      )}
    >
      {label}
    </span>
  );
}
