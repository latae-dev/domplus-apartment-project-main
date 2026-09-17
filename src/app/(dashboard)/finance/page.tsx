import Link from "next/link";
import { requireSessionDorm } from "@/lib/authz";
import { canDeleteRecords } from "@/lib/domain";
import { formatBaht, formatThaiDateShort, fullTenantName, satangToBaht } from "@/lib/format";
import { listExpenses, listPayments } from "@/lib/finance";
import { th } from "@/lib/i18n/th";
import { deleteExpenseAction } from "./actions";
import { ConfirmSubmit } from "@/components/ui/ConfirmSubmit";
import { PageHeader } from "@/components/ui/Form";
import { EmptyState, SurfaceCard } from "@/components/ui/SurfaceCard";
import { StatusBadge } from "@/components/ui/StatusBadge";

export default async function FinancePage() {
  const session = await requireSessionDorm();
  const [payments, expenses] = await Promise.all([
    listPayments(session.dormitoryId, {}),
    listExpenses(session.dormitoryId),
  ]);

  return (
    <>
      <PageHeader
        title={th.nav.finance}
        description={th.pageHint.finance}
        actionHref="/finance/payments/new"
        actionLabel={th.crud.addPayment}
      />
      <SurfaceCard>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[16px] font-semibold">{th.recentPayments.title}</h2>
        </div>
        {payments.length === 0 ? (
          <EmptyState message={th.crud.emptyPayments} actionHref="/finance/payments/new" actionLabel={th.crud.addPayment} />
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table min-w-[720px]">
              <thead className="text-ink-muted">
                <tr>
                  <th className="py-2 font-medium">{th.crud.tenant}</th>
                  <th className="py-2 font-medium">{th.crud.room}</th>
                  <th className="py-2 font-medium">{th.crud.period}</th>
                  <th className="py-2 font-medium">{th.crud.amount}</th>
                  <th className="py-2 font-medium">{th.crud.statusLabel}</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id} className="border-t border-line">
                    <td className="py-3">{fullTenantName(payment.lease.tenant)}</td>
                    <td className="py-3">{payment.lease.room.number}</td>
                    <td className="py-3">{payment.period}</td>
                    <td className="py-3 tabular">{formatBaht(satangToBaht(payment.amount))}</td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={payment.status} />
                        {payment.status !== "PAID" ? (
                          <Link href={`/finance/payments/${payment.id}/edit`} className="text-primary">
                            {th.edit}
                          </Link>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SurfaceCard>
      <SurfaceCard>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[16px] font-semibold">{th.crud.expenses}</h2>
          <Link href="/finance/expenses/new" className="text-sm text-primary">
            {th.crud.addExpense}
          </Link>
        </div>
        {expenses.length === 0 ? (
          <EmptyState message={th.crud.emptyExpenses} actionHref="/finance/expenses/new" actionLabel={th.crud.addExpense} />
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table min-w-[640px]">
              <thead className="text-ink-muted">
                <tr>
                  <th className="py-2 font-medium">{th.crud.category}</th>
                  <th className="py-2 font-medium">{th.crud.spentAt}</th>
                  <th className="py-2 font-medium">{th.crud.amount}</th>
                  <th className="py-2 font-medium">{th.actions}</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((expense) => (
                  <tr key={expense.id} className="border-t border-line">
                    <td className="py-3">{expense.category}</td>
                    <td className="py-3">{formatThaiDateShort(expense.spentAt)}</td>
                    <td className="py-3 tabular">{formatBaht(satangToBaht(expense.amount))}</td>
                    <td className="py-3">
                      <Link href={`/finance/expenses/${expense.id}/edit`} className="mr-3 text-primary">
                        {th.edit}
                      </Link>
                      {canDeleteRecords(session.role) ? (
                        <ConfirmSubmit
                          action={deleteExpenseAction.bind(null, expense.id)}
                          label={th.delete}
                          message={th.crud.confirmDelete}
                          variant="danger-text"
                        />
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SurfaceCard>
    </>
  );
}
