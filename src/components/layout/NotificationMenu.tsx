"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { formatRelativeTh } from "@/lib/format";
import { th } from "@/lib/i18n/th";
import { cn } from "@/lib/utils";
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/app/(dashboard)/notifications/actions";
import {
  NOTIFICATION_ICONS,
  type NotificationListItem,
} from "@/components/notifications/types";

export function NotificationMenu({
  unread,
  items,
}: {
  unread: number;
  items: NotificationListItem[];
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const badge = unread === 0 ? null : unread > 99 ? "99+" : String(unread);
  const now = new Date();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onEscape);
    };
  }, [open]);

  function openItem(item: NotificationListItem): void {
    startTransition(async () => {
      if (!item.readAt) {
        await markNotificationReadAction(item.id);
      }
      setOpen(false);
      if (item.href) {
        router.push(item.href);
      }
    });
  }

  function markAll(): void {
    startTransition(async () => {
      await markAllNotificationsReadAction();
      router.refresh();
    });
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={th.notifications.aria(unread)}
        className="relative flex size-10 items-center justify-center rounded-md border border-line bg-surface text-ink-secondary hover:bg-row-hover"
        onClick={() => setOpen((value) => !value)}
      >
        <Bell className="size-5" />
        {badge ? (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-tone-red-solid px-1 text-[10px] text-white">
            {badge}
          </span>
        ) : null}
      </button>
      {open ? (
        <div
          role="dialog"
          aria-label={th.notifications.title}
          className="absolute right-0 z-30 mt-2 flex w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-hover"
        >
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <div>
              <p className="text-sm font-semibold">{th.notifications.title}</p>
              {unread > 0 ? (
                <p className="text-[12px] text-ink-muted">
                  {th.notifications.unread} {unread}
                </p>
              ) : null}
            </div>
            {unread > 0 ? (
              <button
                type="button"
                disabled={pending}
                className="text-sm text-primary disabled:opacity-50"
                onClick={markAll}
              >
                {th.notifications.markAll}
              </button>
            ) : null}
          </div>
          {items.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-ink-secondary">{th.notifications.empty}</p>
          ) : (
            <ul className="max-h-[28rem] overflow-y-auto p-1.5">
              {items.map((item) => {
                const meta = NOTIFICATION_ICONS[item.type];
                const Icon = meta.icon;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      disabled={pending}
                      className="flex w-full items-start gap-3 rounded-md px-2.5 py-2.5 text-left hover:bg-row-hover disabled:opacity-60"
                      onClick={() => openItem(item)}
                    >
                      <span
                        className={cn(
                          "flex size-9 shrink-0 items-center justify-center rounded-full text-white",
                          meta.className,
                        )}
                      >
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span
                            className={cn(
                              "text-[14px]",
                              item.readAt ? "font-medium" : "font-semibold",
                            )}
                          >
                            {item.title}
                          </span>
                          <span className="shrink-0 text-[11px] text-ink-muted">
                            {formatRelativeTh(new Date(item.createdAt), now)}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-[12px] text-ink-secondary">{item.body}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
