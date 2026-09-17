"use client";

import { useActionState } from "react";
import { fieldClassName, FormActions, FormError, FormField } from "@/components/ui/Form";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { fullTenantName, satangToBaht } from "@/lib/format";
import { th } from "@/lib/i18n/th";
import { createPaymentAction, updatePaymentAction } from "./actions";

export function PaymentForm({
  leases,
  payment,
  defaultLeaseId,
  defaultPeriod,
}: {
  leases: Array<{
    id: string;
    rent: number;
    room: { number: string };
    tenant: { title: string; firstName: string; lastName: string };
  }>;
  payment?: { id: string; leaseId: string; amount: number; period: string; status: "PAID" | "PENDING" | "OVERDUE" };
  defaultLeaseId?: string;
  defaultPeriod?: string;
}) {
  const action = payment ? updatePaymentAction.bind(null, payment.id) : createPaymentAction;
  const [state, formAction] = useActionState(action, undefined);
  const selected = leases.find((lease) => lease.id === (payment?.leaseId ?? defaultLeaseId)) ?? leases[0];

  return (
    <SurfaceCard className="max-w-xl space-y-4">
      <h1 className="text-[18px] font-semibold">{th.crud.addPayment}</h1>
      <FormError message={state?.error} />
      <form action={formAction} className="space-y-4">
        <FormField id="leaseId" label={th.nav.leases}>
          <select
            id="leaseId"
            name="leaseId"
            required
            defaultValue={payment?.leaseId ?? defaultLeaseId}
            disabled={Boolean(payment)}
            className={fieldClassName}
          >
            {leases.map((lease) => (
              <option key={lease.id} value={lease.id}>
                ห้อง {lease.room.number} · {fullTenantName(lease.tenant)}
              </option>
            ))}
          </select>
        </FormField>
        {payment ? <input type="hidden" name="leaseId" value={payment.leaseId} /> : null}
        <FormField id="period" label={th.crud.period}>
          <input id="period" name="period" required defaultValue={payment?.period ?? defaultPeriod} placeholder="2026-09" className={fieldClassName} />
        </FormField>
        <FormField id="amountBaht" label={th.crud.amount}>
          <input
            id="amountBaht"
            name="amountBaht"
            type="number"
            min={1}
            required
            defaultValue={payment ? satangToBaht(payment.amount) : selected ? satangToBaht(selected.rent) : 3500}
            className={fieldClassName}
          />
        </FormField>
        <FormField id="status" label={th.crud.paymentStatus}>
          <select id="status" name="status" defaultValue={payment?.status ?? "PAID"} className={fieldClassName}>
            <option value="PAID">{th.status.PAID}</option>
            <option value="PENDING">{th.status.PENDING}</option>
            <option value="OVERDUE">{th.status.OVERDUE}</option>
          </select>
        </FormField>
        <FormActions cancelHref="/finance" submitLabel={th.save} />
      </form>
    </SurfaceCard>
  );
}
