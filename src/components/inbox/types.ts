import type { UserRole } from "@/generated/prisma";

export type InboxMessageItem = {
  id: string;
  body: string;
  authorId: string;
  authorName: string;
  createdAt: string;
};

export type InboxConversationItem = {
  id: string;
  tenantName: string;
  latestBody: string | null;
  unread: boolean;
  updatedAt: string;
};

export type InboxChatRecipient = {
  tenantId: string;
  tenantName: string;
  roomNumber: string | null;
  conversationId: string | null;
};

export type InboxThreadMessage = {
  id: string;
  body: string;
  senderType: "STAFF" | "TENANT";
  senderName: string;
  createdAt: string;
};

export type InboxThread = {
  id: string;
  tenantName: string;
  messages: InboxThreadMessage[];
};

export type InboxActor = {
  userId: string;
  role: UserRole;
};
