"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { actionErrorMessage, rethrowRedirect } from "@/lib/action-error";
import { requireSessionDorm } from "@/lib/authz";
import { entityIdSchema, portalTokenRequestSchema, tenantFormSchema } from "@/lib/schemas";
import { createTenantPortalToken } from "@/lib/portal-tokens";
import { createTenant, deleteTenant, updateTenant } from "@/lib/tenants";
import { th } from "@/lib/i18n/th";

function parseTenant(formData: FormData) {
  return tenantFormSchema.safeParse({
    title: formData.get("title"),
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    gender: formData.get("gender"),
    phone: formData.get("phone"),
  });
}

export async function createTenantAction(
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  const session = await requireSessionDorm();
  const parsed = parseTenant(formData);
  if (!parsed.success) {
    return { error: th.errors.invalid };
  }
  try {
    const tenant = await createTenant(session.dormitoryId, parsed.data);
    revalidatePath("/tenants");
    redirect(`/tenants/${tenant.id}`);
  } catch (error) {
    rethrowRedirect(error);
    return { error: actionErrorMessage(error) };
  }
}

export async function updateTenantAction(
  id: string,
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  id = entityIdSchema.parse(id);
  const session = await requireSessionDorm();
  const parsed = parseTenant(formData);
  if (!parsed.success) {
    return { error: th.errors.invalid };
  }
  try {
    await updateTenant(session.dormitoryId, id, parsed.data);
    revalidatePath("/tenants");
    redirect(`/tenants/${id}`);
  } catch (error) {
    rethrowRedirect(error);
    return { error: actionErrorMessage(error) };
  }
}

export async function deleteTenantAction(id: string): Promise<void> {
  id = entityIdSchema.parse(id);
  const session = await requireSessionDorm();
  await deleteTenant(session.dormitoryId, session.userId, id, session.role);
  revalidatePath("/tenants");
  redirect("/tenants");
}

export async function createPortalTokenAction(
  tenantId: string,
  _prev: { error?: string; url?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string; url?: string }> {
  const session = await requireSessionDorm();
  const parsed = portalTokenRequestSchema.safeParse({
    tenantId,
    email: formData.get("email"),
    type: formData.get("type"),
  });
  if (!parsed.success) {
    return { error: th.errors.invalid };
  }
  try {
    const result = await createTenantPortalToken(
      session.dormitoryId,
      session.userId,
      session.role,
      parsed.data.tenantId,
      parsed.data.email,
      parsed.data.type,
    );
    const segment = result.type === "INVITE" ? "invite" : "reset";
    return { url: `/portal/${segment}/${result.token}` };
  } catch (error) {
    return { error: actionErrorMessage(error) };
  }
}
