"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { signOutAction } from "@/app/(dashboard)/settings/actions";
import { th } from "@/lib/i18n/th";
import { initialsFromName } from "@/lib/format";
import type { UserRole } from "@/generated/prisma";

export function UserMenu({
  displayName,
  role,
  avatarUrl,
  isPlatformAdmin,
}: {
  displayName: string;
  role: UserRole;
  avatarUrl: string | null;
  isPlatformAdmin: boolean;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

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

  function focusMenuItem(direction: 1 | -1): void {
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [],
    );
    const current = items.indexOf(document.activeElement as HTMLElement);
    const next = current < 0 ? (direction === 1 ? 0 : items.length - 1) : (current + direction + items.length) % items.length;
    items[next]?.focus();
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        ref={buttonRef}
        type="button"
        className="flex items-center gap-3 rounded-md border border-line bg-surface py-1.5 pr-3 pl-1.5 hover:bg-row-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={th.settings.menu}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setOpen(true);
            requestAnimationFrame(() => focusMenuItem(1));
          }
        }}
      >
        {avatarUrl ? (
          <img src={avatarUrl} alt="" className="size-11 rounded-full object-cover" />
        ) : (
          <span className="flex size-11 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary">
            {initialsFromName(displayName)}
          </span>
        )}
        <span className="hidden min-w-0 max-w-[200px] text-left sm:block">
          <span className="block truncate text-[14px] font-medium">{displayName}</span>
          <span className="block truncate text-[12px] text-ink-muted">{th.role[role]}</span>
        </span>
        <ChevronDown className="size-4 text-ink-muted" aria-hidden="true" />
      </button>
      {open ? (
        <div
          role="menu"
          ref={menuRef}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              focusMenuItem(event.key === "ArrowDown" ? 1 : -1);
            }
          }}
          className="absolute right-0 z-20 mt-2 w-52 rounded-lg border border-line bg-surface p-1.5 shadow-hover"
        >
          <Link
            href="/settings"
            role="menuitem"
            className="block rounded-md px-3 py-2 text-sm hover:bg-primary-soft"
            onClick={() => setOpen(false)}
          >
            {th.settings.title}
          </Link>
          {isPlatformAdmin ? (
            <Link
              href="/platform"
              role="menuitem"
              className="block rounded-md px-3 py-2 text-sm hover:bg-primary-soft"
              onClick={() => setOpen(false)}
            >
              {th.platform.title}
            </Link>
          ) : null}
          <form action={signOutAction}>
            <button
              type="submit"
              role="menuitem"
              className="w-full rounded-md px-3 py-2 text-left text-sm text-tone-red-solid hover:bg-tone-red-soft"
            >
              {th.settings.signOut}
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
