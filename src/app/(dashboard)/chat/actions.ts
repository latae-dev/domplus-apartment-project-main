"use server";

import { revalidatePath } from "next/cache";
import { actionErrorMessage, rethrowRedirect } from "@/lib/action-error";
import { requireSessionDorm } from "@/lib/authz";
import { chatMessageSchema, entityIdSchema } from "@/lib/schemas";
import {
  getStaffConversation,
  markStaffConversationRead,
  postStaffChatMessage,
  startStaffConversationMessage,
} from "@/lib/portal";
import { fullTenantName } from "@/lib/format";
import { th } from "@/lib/i18n/th";
import type { InboxThread } from "@/components/inbox/types";

function revalidateInbox(): void {
  revalidatePath("/", "layout");
}

export async function postStaffChatAction(
  conversationId: string,
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  const session = await requireSessionDorm();
  const id = entityIdSchema.safeParse(conversationId);
  const message = chatMessageSchema.safeParse({ body: formData.get("body") });
  if (!id.success || !message.success) {
    return { error: th.errors.invalid };
  }
  await postStaffChatMessage(
    session.dormitoryId,
    session.userId,
    id.data,
    message.data.body,
  );
  revalidateInbox();
  return {};
}

export async function startStaffChatAction(
  _prev: { error?: string; conversationId?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string; conversationId?: string }> {
  const session = await requireSessionDorm();
  const tenantId = entityIdSchema.safeParse(formData.get("tenantId"));
  const message = chatMessageSchema.safeParse({ body: formData.get("body") });
  if (!tenantId.success || !message.success) {
    return { error: th.errors.invalid };
  }
  try {
    const conversationId = await startStaffConversationMessage(
      session.dormitoryId,
      session.userId,
      tenantId.data,
      message.data.body,
    );
    revalidateInbox();
    return { conversationId };
  } catch (error) {
    rethrowRedirect(error);
    return { error: actionErrorMessage(error) };
  }
}

export async function markStaffConversationReadAction(conversationId: string): Promise<void> {
  const session = await requireSessionDorm();
  const id = entityIdSchema.parse(conversationId);
  await markStaffConversationRead(session.dormitoryId, id);
  revalidateInbox();
}

export async function loadStaffConversationAction(
  conversationId: string,
): Promise<InboxThread | null> {
  const session = await requireSessionDorm();
  const id = entityIdSchema.parse(conversationId);
  const conversation = await getStaffConversation(session.dormitoryId, id);
  if (!conversation) {
    return null;
  }
  return {
    id: conversation.id,
    tenantName: fullTenantName(conversation.tenant),
    messages: conversation.messages
      .slice()
      .reverse()
      .map((message) => ({
        id: message.id,
        body: message.body,
        senderType: message.senderType,
        senderName:
          message.senderType === "STAFF"
            ? (message.senderUser?.displayName ?? th.role.STAFF)
            : fullTenantName(conversation.tenant),
        createdAt: message.createdAt.toISOString(),
      })),
  };
}
