"use client";

import { useActionState } from "react";
import { fieldClassName, FormActions, FormError, FormField } from "@/components/ui/Form";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { th } from "@/lib/i18n/th";
import { createMaintenanceAction, updateMaintenanceAction } from "./actions";

export function MaintenanceForm({
  rooms,
  item,
}: {
  rooms: Array<{ id: string; number: string }>;
  item?: { id: string; roomId: string; title: string; status: "PENDING" | "IN_PROGRESS" | "DONE" | "CANCELLED" };
}) {
  const action = item ? updateMaintenanceAction.bind(null, item.id) : createMaintenanceAction;
  const [state, formAction] = useActionState(action, undefined);

  return (
    <SurfaceCard className="max-w-xl space-y-4">
      <h1 className="text-[18px] font-semibold">{item ? th.crud.editMaintenance : th.crud.addMaintenance}</h1>
      <FormError message={state?.error} />
      <form action={formAction} className="space-y-4">
        <FormField id="roomId" label={th.crud.room}>
          <select id="roomId" name="roomId" required defaultValue={item?.roomId} disabled={Boolean(item)} className={fieldClassName}>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.number}
              </option>
            ))}
          </select>
        </FormField>
        {item ? <input type="hidden" name="roomId" value={item.roomId} /> : null}
        <FormField id="title" label={th.crud.issueTitle}>
          <input id="title" name="title" required defaultValue={item?.title} className={fieldClassName} />
        </FormField>
        {item ? (
          <FormField id="status" label={th.crud.statusLabel}>
            <select id="status" name="status" defaultValue={item.status} className={fieldClassName}>
              <option value="PENDING">{th.status.WAITING}</option>
              <option value="IN_PROGRESS">{th.status.IN_PROGRESS}</option>
              <option value="DONE">{th.status.DONE}</option>
              <option value="CANCELLED">{th.status.CANCELLED}</option>
            </select>
          </FormField>
        ) : null}
        <FormActions cancelHref={item ? `/maintenance/${item.id}` : "/maintenance"} submitLabel={th.save} />
      </form>
    </SurfaceCard>
  );
}
