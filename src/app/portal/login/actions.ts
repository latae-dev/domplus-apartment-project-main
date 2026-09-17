"use server";

import { redirect } from "next/navigation";
import { portalLogin } from "@/lib/portal-auth";
import { portalLoginSchema } from "@/lib/schemas";
import { th } from "@/lib/i18n/th";

export async function portalLoginAction(
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  const parsed = portalLoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: th.errors.invalid };
  }
  if (!(await portalLogin(parsed.data.email, parsed.data.password))) {
    return { error: th.portal.loginError };
  }
  redirect("/portal");
}
