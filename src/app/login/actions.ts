"use server";

import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { rethrowRedirect } from "@/lib/action-error";
import { prisma } from "@/lib/db";
import { portalLogin } from "@/lib/portal-auth";

function safeCallbackUrl(value: string): string {
  return value.startsWith("/") && !value.startsWith("//") ? value : "/";
}

export async function staffLoginAction(formData: FormData): Promise<void> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const callbackUrl = safeCallbackUrl(String(formData.get("callbackUrl") ?? "/"));

  const tenantAccount = await prisma.tenantAccount.findUnique({
    where: { email },
    select: { id: true },
  });
  if (tenantAccount) {
    if (await portalLogin(email, password)) {
      redirect("/portal");
    }
    redirect("/portal/login?error=1");
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: callbackUrl,
    });
  } catch (error) {
    rethrowRedirect(error);
    redirect(`/login?error=CredentialsSignin&callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
}
