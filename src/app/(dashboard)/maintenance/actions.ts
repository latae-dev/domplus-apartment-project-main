"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { actionErrorMessage, rethrowRedirect } from "@/lib/action-error";
import { requireSessionDorm } from "@/lib/authz";
import { createMaintenance, deleteMaintenance, updateMaintenance } from "@/lib/maintenance";
import { entityIdSchema, maintenanceFormSchema } from "@/lib/schemas";
import { th } from "@/lib/i18n/th";

export async function createMaintenanceAction(
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  const session = await requireSessionDorm();
  const parsed = maintenanceFormSchema.safeParse({
    roomId: formData.get("roomId"),
    title: formData.get("title"),
  });
  if (!parsed.success) {
    return { error: th.errors.invalid };
  }
  try {
    const item = await createMaintenance(session.dormitoryId, parsed.data);
    revalidatePath("/maintenance");
    revalidatePath("/");
    redirect(`/maintenance/${item.id}`);
  } catch (error) {
    rethrowRedirect(error);
    return { error: actionErrorMessage(error) };
  }
}

export async function updateMaintenanceAction(
  id: string,
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  id = entityIdSchema.parse(id);
  const session = await requireSessionDorm();
  const parsed = maintenanceFormSchema.safeParse({
    roomId: formData.get("roomId"),
    title: formData.get("title"),
    status: formData.get("status"),
  });
  if (!parsed.success || !parsed.data.status) {
    return { error: th.errors.invalid };
  }
  try {
    await updateMaintenance(session.dormitoryId, id, {
      title: parsed.data.title,
      status: parsed.data.status,
    });
    revalidatePath("/maintenance");
    redirect(`/maintenance/${id}`);
  } catch (error) {
    rethrowRedirect(error);
    return { error: actionErrorMessage(error) };
  }
}

export async function deleteMaintenanceAction(id: string): Promise<void> {
  id = entityIdSchema.parse(id);
  const session = await requireSessionDorm();
  await deleteMaintenance(session.dormitoryId, session.userId, id, session.role);
  revalidatePath("/maintenance");
  redirect("/maintenance");
}
