"use client";

import { useActionState } from "react";
import { fieldClassName, FormActions, FormError, FormField } from "@/components/ui/Form";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { fullTenantName, satangToBaht } from "@/lib/format";
import { th } from "@/lib/i18n/th";
import { createLeaseAction } from "./actions";

export function LeaseForm({
  rooms,
  tenants,
  defaultRoomId,
}: {
  rooms: Array<{ id: string; number: string; monthlyRent: number }>;
  tenants: Array<{ id: string; title: string; firstName: string; lastName: string }>;
  defaultRoomId?: string;
}) {
  const [state, formAction] = useActionState(createLeaseAction, undefined);
  const selected = rooms.find((room) => room.id === defaultRoomId) ?? rooms[0];

  return (
    <SurfaceCard className="max-w-xl space-y-4">
      <h1 className="text-[18px] font-semibold">{th.crud.addLease}</h1>
      <FormError message={state?.error} />
      <form action={formAction} className="space-y-4">
        <FormField id="roomId" label={th.crud.room}>
          <select id="roomId" name="roomId" required defaultValue={defaultRoomId} className={fieldClassName}>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.number}
              </option>
            ))}
          </select>
        </FormField>
        <FormField id="tenantId" label={th.crud.tenant}>
          <select id="tenantId" name="tenantId" required className={fieldClassName}>
            {tenants.map((tenant) => (
              <option key={tenant.id} value={tenant.id}>
                {fullTenantName(tenant)}
              </option>
            ))}
          </select>
        </FormField>
        <FormField id="startDate" label={th.crud.startDate}>
          <input id="startDate" name="startDate" type="date" required className={fieldClassName} />
        </FormField>
        <FormField id="endDate" label={th.crud.endDate}>
          <input id="endDate" name="endDate" type="date" required className={fieldClassName} />
        </FormField>
        <FormField id="rentBaht" label={th.crud.rent}>
          <input
            id="rentBaht"
            name="rentBaht"
            type="number"
            min={1}
            required
            defaultValue={selected ? satangToBaht(selected.monthlyRent) : 3500}
            className={fieldClassName}
          />
        </FormField>
        <FormField id="depositBaht" label={th.crud.deposit}>
          <input
            id="depositBaht"
            name="depositBaht"
            type="number"
            min={0}
            required
            defaultValue={selected ? satangToBaht(selected.monthlyRent) : 3500}
            className={fieldClassName}
          />
        </FormField>
        <FormActions cancelHref="/leases" submitLabel={th.save} />
      </form>
    </SurfaceCard>
  );
}
