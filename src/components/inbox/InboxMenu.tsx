"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, MessageSquare, X } from "lucide-react";
import { canDeleteMessage } from "@/lib/domain";
import { formatThaiDateShort, formatThaiTime } from "@/lib/format";
import { th } from "@/lib/i18n/th";
import { cn } from "@/lib/utils";
import { ConfirmSubmit } from "@/components/ui/ConfirmSubmit";
import { MessageComposer } from "@/app/(dashboard)/messages/message-form";
import { deleteMessageAction } from "@/app/(dashboard)/messages/actions";
import { loadStaffConversationAction } from "@/app/(dashboard)/chat/actions";
import { StaffChatForm } from "@/app/(dashboard)/chat/chat-form";
import { ChatRealtime } from "@/app/(dashboard)/chat/chat-realtime";
import type {
  InboxActor,
  InboxChatRecipient,
  InboxConversationItem,
  InboxMessageItem,
  InboxThread,
} from "@/components/inbox/types";
import { StartStaffChatForm } from "@/components/inbox/StartStaffChatForm";

type InboxTab = "messages" | "chat";

function parseTab(value: string | null): InboxTab | null {
  return value === "messages" || value === "chat" ? value : null;
}

const subscribeNever = () => () => undefined;
const clientTrue = () => true;
const serverFalse = () => false;

export function InboxMenu({
  actor,
  messages,
  conversations,
  recipients,
  unreadChats,
}: {
  actor: InboxActor;
  messages: InboxMessageItem[];
  conversations: InboxConversationItem[];
  recipients: InboxChatRecipient[];
  unreadChats: number;
}) {
  const searchParams = useSearchParams();
  const inboxParam = parseTab(searchParams.get("inbox"));
  const conversationParam = searchParams.get("c");
  return (
    <InboxPanel
      key={inboxParam ? `${inboxParam}:${conversationParam ?? ""}` : "inbox"}
      actor={actor}
      messages={messages}
      conversations={conversations}
      recipients={recipients}
      unreadChats={unreadChats}
      inboxParam={inboxParam}
      conversationParam={conversationParam}
    />
  );
}

function InboxPanel({
  actor,
  messages,
  conversations,
  recipients,
  unreadChats,
  inboxParam,
  conversationParam,
}: {
  actor: InboxActor;
  messages: InboxMessageItem[];
  conversations: InboxConversationItem[];
  recipients: InboxChatRecipient[];
  unreadChats: number;
  inboxParam: InboxTab | null;
  conversationParam: string | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(inboxParam !== null);
  const [tab, setTab] = useState<InboxTab>(inboxParam ?? "messages");
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    conversationParam,
  );
  const [thread, setThread] = useState<InboxThread | null>(null);
  const [threadError, setThreadError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const mounted = useSyncExternalStore(subscribeNever, clientTrue, serverFalse);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const badge = unreadChats === 0 ? null : unreadChats > 99 ? "99+" : String(unreadChats);

  const loadThread = useCallback(async (conversationId: string) => {
    try {
      const next = await loadStaffConversationAction(conversationId);
      setThread(next);
      setThreadError(next ? null : th.loadError);
    } catch {
      setThreadError(th.loadError);
    }
  }, []);

  const openConversation = useCallback((conversationId: string) => {
    setActiveConversationId(conversationId);
  }, []);

  const queryString = searchParams.toString();
  const close = useCallback(() => {
    setOpen(false);
    setActiveConversationId(null);
    setThread(null);
    const params = new URLSearchParams(queryString);
    if (!params.get("inbox") && !params.get("c")) {
      buttonRef.current?.focus();
      return;
    }
    params.delete("inbox");
    params.delete("c");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    buttonRef.current?.focus();
  }, [pathname, queryString, router]);

  useEffect(() => {
    if (!open || tab !== "chat" || !activeConversationId) {
      return;
    }
    startTransition(() => {
      void loadThread(activeConversationId);
    });
  }, [activeConversationId, conversations, loadThread, open, tab]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (tab === "chat" && activeConversationId) {
        setActiveConversationId(null);
        setThread(null);
        return;
      }
      close();
    };
    document.addEventListener("keydown", onEscape);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onEscape);
    };
  }, [activeConversationId, close, open, tab]);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus();
  }, [open]);

  function backToChats(): void {
    setActiveConversationId(null);
    setThread(null);
    setThreadError(null);
  }

  const panel =
    open && mounted
      ? createPortal(
          <div className="fixed inset-0 z-[60]">
            <button
              type="button"
              className="absolute inset-0 bg-ink/40"
              aria-label={th.inbox.close}
              onClick={close}
            />
            <div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label={th.inbox.title}
              tabIndex={-1}
              className="absolute inset-y-0 right-0 flex h-full w-full max-w-md flex-col bg-surface shadow-hover"
            >
              <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
                {tab === "chat" && activeConversationId ? (
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 text-sm text-ink-secondary hover:text-ink"
                    onClick={backToChats}
                  >
                    <ArrowLeft className="size-4" aria-hidden="true" />
                    {th.inbox.back}
                  </button>
                ) : (
                  <p className="text-sm font-semibold">{th.inbox.title}</p>
                )}
                <button
                  type="button"
                  className="flex size-9 items-center justify-center rounded-md text-ink-secondary hover:bg-row-hover"
                  aria-label={th.inbox.close}
                  onClick={close}
                >
                  <X className="size-4" />
                </button>
              </div>
              {!(tab === "chat" && activeConversationId) ? (
                <div role="tablist" className="grid grid-cols-2 border-b border-line p-1.5">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === "messages"}
                    className={cn(
                      "rounded-md px-3 py-2 text-sm",
                      tab === "messages"
                        ? "bg-primary-soft font-medium text-primary"
                        : "text-ink-secondary hover:bg-row-hover",
                    )}
                    onClick={() => setTab("messages")}
                  >
                    {th.inbox.tabNotes}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === "chat"}
                    className={cn(
                      "rounded-md px-3 py-2 text-sm",
                      tab === "chat"
                        ? "bg-primary-soft font-medium text-primary"
                        : "text-ink-secondary hover:bg-row-hover",
                    )}
                    onClick={() => setTab("chat")}
                  >
                    {th.inbox.tabChat}
                    {unreadChats > 0 ? (
                      <span className="ml-2 text-[11px] text-tone-red-solid">{unreadChats}</span>
                    ) : null}
                  </button>
                </div>
              ) : null}
              <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                {tab === "messages" ? (
                  <TeamNotesPanel actor={actor} messages={messages} />
                ) : activeConversationId ? (
                  <ChatThreadPanel
                    conversationId={activeConversationId}
                    pending={pending}
                    thread={thread}
                    error={threadError}
                    onRefresh={() => {
                      void loadThread(activeConversationId);
                    }}
                  />
                ) : (
                  <ChatListPanel
                    conversations={conversations}
                    recipients={recipients}
                    onOpen={openConversation}
                  />
                )}
              </div>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <div>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={th.inbox.aria(unreadChats)}
        className="relative flex size-10 items-center justify-center rounded-md border border-line bg-surface text-ink-secondary hover:bg-row-hover"
        onClick={() => {
          if (open) {
            close();
            return;
          }
          setOpen(true);
        }}
      >
        <MessageSquare className="size-5" />
        {badge ? (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-tone-red-solid px-1 text-[10px] text-white">
            {badge}
          </span>
        ) : null}
      </button>
      {panel}
    </div>
  );
}

function TeamNotesPanel({
  actor,
  messages,
}: {
  actor: InboxActor;
  messages: InboxMessageItem[];
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-line p-4">
        <p className="mb-3 text-[12px] text-ink-muted">{th.pageHint.messages}</p>
        <MessageComposer />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4">
        {messages.length === 0 ? (
          <p className="py-8 text-center text-sm text-ink-secondary">{th.messages.empty}</p>
        ) : (
          <ul className="divide-y divide-line">
            {messages.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium">{item.authorName}</p>
                  <p className="mt-1 text-sm text-ink-secondary">{item.body}</p>
                  <p className="mt-1 text-[11px] text-ink-muted">
                    {formatThaiDateShort(new Date(item.createdAt))}{" "}
                    {formatThaiTime(new Date(item.createdAt))}
                  </p>
                </div>
                {canDeleteMessage(actor.role, item.authorId, actor.userId) ? (
                  <ConfirmSubmit
                    action={deleteMessageAction.bind(null, item.id)}
                    label={th.delete}
                    message={th.messages.confirmDelete}
                    variant="danger-text"
                  />
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function ChatListPanel({
  conversations,
  recipients,
  onOpen,
}: {
  conversations: InboxConversationItem[];
  recipients: InboxChatRecipient[];
  onOpen: (id: string) => void;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-line p-4">
        <p className="mb-3 text-[12px] text-ink-muted">{th.pageHint.chat}</p>
        <StartStaffChatForm recipients={recipients} onStarted={onOpen} />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {conversations.length === 0 ? (
          <p className="px-2 py-8 text-center text-sm text-ink-secondary">{th.portal.emptyChat}</p>
        ) : (
          <ul>
            {conversations.map((conversation) => (
              <li key={conversation.id}>
                <button
                  type="button"
                  className="flex w-full flex-col rounded-md px-3 py-3 text-left hover:bg-row-hover"
                  onClick={() => onOpen(conversation.id)}
                >
                  <span
                    className={conversation.unread ? "font-semibold text-primary" : "font-medium"}
                  >
                    {conversation.tenantName}
                  </span>
                  <span className="mt-0.5 truncate text-sm text-ink-muted">
                    {conversation.latestBody ?? th.portal.emptyChat}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function ChatThreadPanel({
  conversationId,
  pending,
  thread,
  error,
  onRefresh,
}: {
  conversationId: string;
  pending: boolean;
  thread: InboxThread | null;
  error: string | null;
  onRefresh: () => void;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ChatRealtime conversationId={conversationId} onChat={onRefresh} />
      <div className="border-b border-line px-4 py-3">
        <h2 className="text-sm font-semibold">{thread?.tenantName ?? th.portal.staffChat}</h2>
      </div>
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-4">
        {error ? <p className="text-sm text-tone-red-solid">{error}</p> : null}
        {pending && !thread ? (
          <p className="text-sm text-ink-muted">{th.inbox.loading}</p>
        ) : null}
        {thread?.messages.map((message) => (
          <div
            key={message.id}
            className={cn(
              "rounded-md p-3 text-sm",
              message.senderType === "STAFF" ? "ml-10 bg-primary-soft" : "mr-10 bg-tone-gray-soft",
            )}
          >
            <p className="text-[12px] text-ink-muted">{message.senderName}</p>
            <p>{message.body}</p>
          </div>
        ))}
        {thread && thread.messages.length === 0 ? (
          <p className="text-sm text-ink-muted">{th.portal.emptyChat}</p>
        ) : null}
      </div>
      <div className="border-t border-line p-4">
        <StaffChatForm conversationId={conversationId} />
      </div>
    </div>
  );
}
