import { notFound } from "next/navigation";
import { requireSessionDorm } from "@/lib/authz";
import { getExpense } from "@/lib/finance";
import { ExpenseForm } from "../../../expense-form";
import { entityIdSchema } from "@/lib/schemas";

export default async function EditExpensePage({ params }: { params: Promise<{ id: string }> }) {
  const id = entityIdSchema.parse((await params).id);
  const session = await requireSessionDorm();
  const expense = await getExpense(session.dormitoryId, id);
  if (!expense) {
    notFound();
  }
  return <ExpenseForm expense={expense} />;
}
