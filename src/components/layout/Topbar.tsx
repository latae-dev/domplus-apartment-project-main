import { Suspense } from "react";
import { InboxMenu } from "@/components/inbox/InboxMenu";
import { NotificationMenu } from "@/components/layout/NotificationMenu";
import { UserMenu } from "@/components/layout/UserMenu";
import { MessageSquare } from "lucide-react";
import { th } from "@/lib/i18n/th";
import type { UserRole } from "@/generated/prisma";
import type { NotificationListItem } from "@/components/notifications/types";
import type {
  InboxActor,
  InboxChatRecipient,
  InboxConversationItem,
  InboxMessageItem,
} from "@/components/inbox/types";

function InboxButtonFallback({ unreadChats }: { unreadChats: number }) {
  const badge = unreadChats === 0 ? null : unreadChats > 99 ? "99+" : String(unreadChats);
  return (
    <button
      type="button"
      aria-label={th.inbox.aria(unreadChats)}
      className="relative flex size-10 items-center justify-center rounded-md border border-line bg-surface text-ink-secondary"
      disabled
    >
      <MessageSquare className="size-5" />
      {badge ? (
        <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-tone-red-solid px-1 text-[10px] text-white">
          {badge}
        </span>
      ) : null}
    </button>
  );
}

export function Topbar({
  displayName,
  role,
  avatarUrl,
  isPlatformAdmin,
  unread,
  notifications,
  actor,
  messages,
  conversations,
  recipients,
  unreadChats,
}: {
  displayName: string;
  role: UserRole;
  avatarUrl: string | null;
  isPlatformAdmin: boolean;
  unread: number;
  notifications: NotificationListItem[];
  actor: InboxActor;
  messages: InboxMessageItem[];
  conversations: InboxConversationItem[];
  recipients: InboxChatRecipient[];
  unreadChats: number;
}) {
  return (
    <div className="flex items-center justify-end gap-2">
      <NotificationMenu unread={unread} items={notifications} />
      <Suspense fallback={<InboxButtonFallback unreadChats={unreadChats} />}>
        <InboxMenu
          actor={actor}
          messages={messages}
          conversations={conversations}
          recipients={recipients}
          unreadChats={unreadChats}
        />
      </Suspense>
      <UserMenu
        displayName={displayName}
        role={role}
        avatarUrl={avatarUrl}
        isPlatformAdmin={isPlatformAdmin}
      />
    </div>
  );
}
