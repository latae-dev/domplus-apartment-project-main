"use client";

import { useActionState } from "react";
import { fieldClassName, FormActions, FormError, FormField } from "@/components/ui/Form";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { satangToBaht } from "@/lib/format";
import { th } from "@/lib/i18n/th";
import { createExpenseAction, updateExpenseAction } from "./actions";

export function ExpenseForm({
  expense,
}: {
  expense?: { id: string; category: string; amount: number; spentAt: Date; note: string | null };
}) {
  const action = expense ? updateExpenseAction.bind(null, expense.id) : createExpenseAction;
  const [state, formAction] = useActionState(action, undefined);
  const spentAt = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(
    expense?.spentAt ?? new Date(),
  );

  return (
    <SurfaceCard className="max-w-xl space-y-4">
      <h1 className="text-[18px] font-semibold">{expense ? th.crud.editExpense : th.crud.addExpense}</h1>
      <FormError message={state?.error} />
      <form action={formAction} className="space-y-4">
        <FormField id="category" label={th.crud.category}>
          <input id="category" name="category" required defaultValue={expense?.category} className={fieldClassName} />
        </FormField>
        <FormField id="amountBaht" label={th.crud.amount}>
          <input
            id="amountBaht"
            name="amountBaht"
            type="number"
            min={1}
            required
            defaultValue={expense ? satangToBaht(expense.amount) : 1000}
            className={fieldClassName}
          />
        </FormField>
        <FormField id="spentAt" label={th.crud.spentAt}>
          <input id="spentAt" name="spentAt" type="date" required defaultValue={spentAt} className={fieldClassName} />
        </FormField>
        <FormField id="note" label={th.crud.note}>
          <input id="note" name="note" defaultValue={expense?.note ?? ""} className={fieldClassName} />
        </FormField>
        <FormActions cancelHref="/finance" submitLabel={th.save} />
      </form>
    </SurfaceCard>
  );
}
