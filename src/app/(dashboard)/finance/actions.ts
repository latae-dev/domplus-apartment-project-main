"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { actionErrorMessage, rethrowRedirect } from "@/lib/action-error";
import { requireSessionDorm } from "@/lib/authz";
import {
  createExpense,
  createPayment,
  deleteExpense,
  updateExpense,
  updatePayment,
} from "@/lib/finance";
import { entityIdSchema, expenseFormSchema, paymentFormSchema } from "@/lib/schemas";
import { th } from "@/lib/i18n/th";

export async function createPaymentAction(
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  const session = await requireSessionDorm();
  const parsed = paymentFormSchema.safeParse({
    leaseId: formData.get("leaseId"),
    amountBaht: formData.get("amountBaht"),
    period: formData.get("period"),
    status: formData.get("status"),
  });
  if (!parsed.success) {
    return { error: th.errors.invalid };
  }
  try {
    await createPayment(session.dormitoryId, session.userId, parsed.data);
    revalidatePath("/finance");
    revalidatePath("/");
    redirect("/finance");
  } catch (error) {
    rethrowRedirect(error);
    return { error: actionErrorMessage(error) };
  }
}

export async function updatePaymentAction(
  id: string,
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  id = entityIdSchema.parse(id);
  const session = await requireSessionDorm();
  const parsed = paymentFormSchema.safeParse({
    leaseId: formData.get("leaseId"),
    amountBaht: formData.get("amountBaht"),
    period: formData.get("period"),
    status: formData.get("status"),
  });
  if (!parsed.success) {
    return { error: th.errors.invalid };
  }
  try {
    await updatePayment(session.dormitoryId, session.userId, id, parsed.data);
    revalidatePath("/finance");
    revalidatePath("/");
    redirect("/finance");
  } catch (error) {
    rethrowRedirect(error);
    return { error: actionErrorMessage(error) };
  }
}

export async function createExpenseAction(
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  const session = await requireSessionDorm();
  const parsed = expenseFormSchema.safeParse({
    category: formData.get("category"),
    amountBaht: formData.get("amountBaht"),
    spentAt: formData.get("spentAt"),
    note: formData.get("note"),
  });
  if (!parsed.success) {
    return { error: th.errors.invalid };
  }
  try {
    await createExpense(session.dormitoryId, session.userId, {
      category: parsed.data.category,
      amountBaht: parsed.data.amountBaht,
      spentAt: new Date(`${parsed.data.spentAt}T12:00:00+07:00`),
      note: parsed.data.note,
    });
    revalidatePath("/finance");
    redirect("/finance");
  } catch (error) {
    rethrowRedirect(error);
    return { error: actionErrorMessage(error) };
  }
}

export async function updateExpenseAction(
  id: string,
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  id = entityIdSchema.parse(id);
  const session = await requireSessionDorm();
  const parsed = expenseFormSchema.safeParse({
    category: formData.get("category"),
    amountBaht: formData.get("amountBaht"),
    spentAt: formData.get("spentAt"),
    note: formData.get("note"),
  });
  if (!parsed.success) {
    return { error: th.errors.invalid };
  }
  try {
    await updateExpense(session.dormitoryId, session.userId, id, {
      category: parsed.data.category,
      amountBaht: parsed.data.amountBaht,
      spentAt: new Date(`${parsed.data.spentAt}T12:00:00+07:00`),
      note: parsed.data.note,
    });
    revalidatePath("/finance");
    redirect("/finance");
  } catch (error) {
    rethrowRedirect(error);
    return { error: actionErrorMessage(error) };
  }
}

export async function deleteExpenseAction(id: string): Promise<void> {
  id = entityIdSchema.parse(id);
  const session = await requireSessionDorm();
  await deleteExpense(session.dormitoryId, session.userId, id, session.role);
  revalidatePath("/finance");
  redirect("/finance");
}
