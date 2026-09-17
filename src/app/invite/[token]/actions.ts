"use server";

import { redirect } from "next/navigation";
import { auth, signIn, unstable_update } from "@/auth";
import { acceptDormInvitation } from "@/lib/invitations";
import { acceptInvitationFormSchema } from "@/lib/schemas";
import { actionErrorMessage, rethrowRedirect } from "@/lib/action-error";
import { th } from "@/lib/i18n/th";

export async function acceptInvitationAction(
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  const parsed = acceptInvitationFormSchema.safeParse({
    token: formData.get("token"),
    displayName: formData.get("displayName") || undefined,
    password: formData.get("password") || undefined,
  });
  if (!parsed.success) {
    return { error: th.errors.invalid };
  }

  try {
    const session = await auth();
    const accepted = await acceptDormInvitation({
      ...parsed.data,
      currentUserId: session?.user?.id,
    });
    if (session?.user?.id) {
      await unstable_update({ user: { dormitoryId: accepted.dormitoryId } });
      redirect("/");
    }
    await signIn("credentials", {
      email: accepted.email,
      password: parsed.data.password,
      redirectTo: "/",
    });
    return {};
  } catch (error) {
    rethrowRedirect(error);
    return { error: actionErrorMessage(error) };
  }
}
