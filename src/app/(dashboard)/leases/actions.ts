"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { actionErrorMessage, rethrowRedirect } from "@/lib/action-error";
import { requireSessionDorm } from "@/lib/authz";
import { createLease, endLease } from "@/lib/leases";
import { entityIdSchema, leaseFormSchema } from "@/lib/schemas";
import { th } from "@/lib/i18n/th";

export async function createLeaseAction(
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  const session = await requireSessionDorm();
  const parsed = leaseFormSchema.safeParse({
    roomId: formData.get("roomId"),
    tenantId: formData.get("tenantId"),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
    rentBaht: formData.get("rentBaht"),
    depositBaht: formData.get("depositBaht"),
  });
  if (!parsed.success) {
    return { error: th.errors.invalid };
  }
  try {
    const lease = await createLease(session.dormitoryId, session.userId, {
      roomId: parsed.data.roomId,
      tenantId: parsed.data.tenantId,
      startDate: new Date(`${parsed.data.startDate}T00:00:00+07:00`),
      endDate: new Date(`${parsed.data.endDate}T00:00:00+07:00`),
      rentBaht: parsed.data.rentBaht,
      depositBaht: parsed.data.depositBaht,
    });
    revalidatePath("/leases");
    revalidatePath("/rooms");
    redirect(`/leases/${lease.id}`);
  } catch (error) {
    rethrowRedirect(error);
    return { error: actionErrorMessage(error) };
  }
}

export async function endLeaseAction(id: string, status: "ENDED" | "CANCELLED"): Promise<void> {
  id = entityIdSchema.parse(id);
  const session = await requireSessionDorm();
  await endLease(session.dormitoryId, id, status, session.userId, session.role);
  revalidatePath("/leases");
  revalidatePath("/rooms");
  redirect(`/leases/${id}`);
}
