import { getShellContext, requireSessionDorm } from "@/lib/authz";
import { listNotifications } from "@/lib/notifications";
import { listMessages } from "@/lib/messages";
import { listChatRecipients, listStaffConversations } from "@/lib/portal";
import { fullTenantName } from "@/lib/format";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RealtimeRefresh } from "@/components/layout/RealtimeRefresh";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";

export default async function DashboardLayout({
  children,
  rail,
}: {
  children: React.ReactNode;
  rail: React.ReactNode;
}) {
  const session = await requireSessionDorm();
  const [shell, notifications, messages, conversations, chatRecipients] = await Promise.all([
    getShellContext(session.userId, session.dormitoryId),
    listNotifications(session.dormitoryId),
    listMessages(session.dormitoryId),
    listStaffConversations(session.dormitoryId),
    listChatRecipients(session.dormitoryId),
  ]);
  const inboxConversations = conversations.map((conversation) => {
    const latest = conversation.messages[0];
    const unread =
      latest?.senderType === "TENANT" &&
      (!conversation.staffReadAt || latest.createdAt > conversation.staffReadAt);
    return {
      id: conversation.id,
      tenantName: fullTenantName(conversation.tenant),
      latestBody: latest?.body ?? null,
      unread,
      updatedAt: conversation.updatedAt.toISOString(),
    };
  });

  return (
    <DashboardShell
      sidebar={
        <Sidebar
          currentDormitoryId={shell.dormitory.id}
          dormitories={shell.dormitories}
          rooms={shell.rooms}
          tenants={shell.tenants}
        />
      }
      topbar={
        <Topbar
          displayName={shell.user.displayName}
          role={shell.user.role}
          avatarUrl={shell.user.avatarUrl}
          isPlatformAdmin={shell.user.isPlatformAdmin}
          unread={shell.unreadNotifications}
          notifications={notifications.map((item) => ({
            id: item.id,
            type: item.type,
            title: item.title,
            body: item.body,
            href: item.href,
            readAt: item.readAt?.toISOString() ?? null,
            createdAt: item.createdAt.toISOString(),
          }))}
          actor={{ userId: session.userId, role: session.role }}
          messages={messages.map((item) => ({
            id: item.id,
            body: item.body,
            authorId: item.authorId,
            authorName: item.author.displayName,
            createdAt: item.createdAt.toISOString(),
          }))}
          conversations={inboxConversations}
          recipients={chatRecipients.map((tenant) => ({
            tenantId: tenant.id,
            tenantName: fullTenantName(tenant),
            roomNumber: tenant.leases[0]?.room.number ?? null,
            conversationId: tenant.conversation?.id ?? null,
          }))}
          unreadChats={inboxConversations.filter((item) => item.unread).length}
        />
      }
      rail={rail}
    >
      <RealtimeRefresh dormitoryId={session.dormitoryId} />
      {children}
    </DashboardShell>
  );
}
