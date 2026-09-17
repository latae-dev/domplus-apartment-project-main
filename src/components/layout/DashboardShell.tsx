"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { th } from "@/lib/i18n/th";

export function DashboardShell({
  sidebar,
  topbar,
  rail,
  children,
}: {
  sidebar: React.ReactNode;
  topbar: React.ReactNode;
  rail?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const hasRail = pathname === "/";

  return (
    <div className="flex min-h-screen bg-bg">
      <aside className="print-hidden sticky top-0 hidden h-screen shrink-0 md:block md:w-20 lg:w-[248px]">
        {sidebar}
      </aside>
      {open ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-ink/40"
            aria-label={th.closeMenu}
            onClick={() => setOpen(false)}
          />
          <div className="relative h-full w-[248px] shadow-hover">{sidebar}</div>
        </div>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="print-hidden sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur">
          <div className="flex h-16 items-center justify-between gap-3 px-4 md:px-6">
            <button
              type="button"
              className="flex size-10 items-center justify-center rounded-md border border-line bg-surface text-ink md:hidden"
              aria-label={open ? th.closeMenu : th.openMenu}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
            <p className="hidden text-sm font-medium text-ink-secondary sm:block md:hidden">
              {th.brand}
            </p>
            <div className="ml-auto">{topbar}</div>
          </div>
        </header>
        <div className="flex-1 p-4 md:p-6">
          {hasRail ? (
            <div className="flex flex-col gap-5 xl:grid xl:grid-cols-[minmax(0,1fr)_320px]">
              <main className="min-w-0 space-y-5">{children}</main>
              <aside className="grid gap-5 lg:grid-cols-3 xl:grid-cols-1">{rail}</aside>
            </div>
          ) : (
            <main className="min-w-0 space-y-5">{children}</main>
          )}
        </div>
      </div>
    </div>
  );
}
