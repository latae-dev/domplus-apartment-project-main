"use server";

import { redirect } from "next/navigation";
import { portalPasswordSchema } from "@/lib/schemas";
import {
  acceptTenantPortalInvite,
  resetTenantPortalPassword,
} from "@/lib/portal-tokens";
import { setPortalSession } from "@/lib/portal-auth";
import { actionErrorMessage } from "@/lib/action-error";
import { th } from "@/lib/i18n/th";

export async function setPortalPasswordAction(
  type: "INVITE" | "RESET",
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  const parsed = portalPasswordSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: th.errors.invalid };
  }
  try {
    const accountId =
      type === "INVITE"
        ? await acceptTenantPortalInvite(parsed.data.token, parsed.data.password)
        : await resetTenantPortalPassword(parsed.data.token, parsed.data.password);
    await setPortalSession(accountId);
    redirect("/portal");
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) {
      throw error;
    }
    return { error: actionErrorMessage(error) };
  }
}
