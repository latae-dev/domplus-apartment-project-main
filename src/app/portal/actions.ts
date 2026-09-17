"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { portalMaintenanceSchema, chatMessageSchema } from "@/lib/schemas";
import { portalSignOut, requirePortalSession } from "@/lib/portal-auth";
import {
  createPortalMaintenance,
  markTenantConversationRead,
  postTenantChatMessage,
} from "@/lib/portal";
import { actionErrorMessage } from "@/lib/action-error";
import { th } from "@/lib/i18n/th";

export async function createPortalMaintenanceAction(
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  const account = await requirePortalSession();
  const parsed = portalMaintenanceSchema.safeParse({ title: formData.get("title") });
  if (!parsed.success) {
    return { error: th.errors.invalid };
  }
  try {
    await createPortalMaintenance(
      account.tenantId,
      account.tenant.dormitoryId,
      parsed.data.title,
    );
    revalidatePath("/portal");
    return {};
  } catch (error) {
    return { error: actionErrorMessage(error) };
  }
}

export async function postTenantChatAction(
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  const account = await requirePortalSession();
  const parsed = chatMessageSchema.safeParse({ body: formData.get("body") });
  if (!parsed.success) {
    return { error: th.errors.invalid };
  }
  await postTenantChatMessage(
    account.id,
    account.tenantId,
    account.tenant.dormitoryId,
    parsed.data.body,
  );
  revalidatePath("/portal");
  return {};
}

export async function portalSignOutAction(): Promise<void> {
  await portalSignOut();
  redirect("/portal/login");
}

export async function markTenantConversationReadAction(): Promise<void> {
  const account = await requirePortalSession();
  await markTenantConversationRead(account.tenantId, account.tenant.dormitoryId);
}
