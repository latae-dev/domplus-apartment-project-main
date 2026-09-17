"use server";

import { revalidatePath } from "next/cache";
import { actionErrorMessage, rethrowRedirect } from "@/lib/action-error";
import { requireSessionDorm } from "@/lib/authz";
import { createMessage, deleteMessage } from "@/lib/messages";
import { entityIdSchema, messageFormSchema } from "@/lib/schemas";
import { th } from "@/lib/i18n/th";

export async function createMessageAction(
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  const session = await requireSessionDorm();
  const parsed = messageFormSchema.safeParse({ body: formData.get("body") });
  if (!parsed.success) {
    return { error: th.errors.invalid };
  }
  try {
    await createMessage(session.dormitoryId, session.userId, parsed.data.body);
    revalidatePath("/", "layout");
    return {};
  } catch (error) {
    rethrowRedirect(error);
    return { error: actionErrorMessage(error) };
  }
}

export async function deleteMessageAction(id: string): Promise<void> {
  id = entityIdSchema.parse(id);
  const session = await requireSessionDorm();
  await deleteMessage(session.dormitoryId, id, { userId: session.userId, role: session.role });
  revalidatePath("/", "layout");
}
