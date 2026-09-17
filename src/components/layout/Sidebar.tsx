"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home } from "lucide-react";
import { NAV_GROUPS } from "@/lib/navigation";
import { th } from "@/lib/i18n/th";
import { cn } from "@/lib/utils";
import { DormSwitcher } from "@/components/layout/DormSwitcher";
import type { Plan } from "@/generated/prisma";

export function Sidebar({
  currentDormitoryId,
  dormitories,
  rooms,
  tenants,
}: {
  currentDormitoryId: string;
  dormitories: Array<{ id: string; name: string; plan: Plan }>;
  rooms: number;
  tenants: number;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-full min-h-screen w-full flex-col bg-linear-to-b from-sidebar-from to-sidebar-to text-sidebar-text">
      <div className="flex items-center gap-3 px-4 pt-5 lg:px-5">
        <span className="flex size-10 items-center justify-center rounded-md bg-white/12">
          <Home className="size-5" aria-hidden="true" />
        </span>
        <div className="hidden min-w-0 max-md:block lg:block">
          <p className="text-[20px] font-semibold leading-6">{th.brand}</p>
          <p className="truncate text-[12px] text-sidebar-muted">{th.tagline}</p>
        </div>
      </div>
      <nav className="mt-6 flex flex-1 flex-col gap-5 overflow-y-auto px-3 pb-4" aria-label={th.mainMenu}>
        {NAV_GROUPS.map((group) => (
          <div key={group.id}>
            <p className="mb-1 hidden px-3 text-[11px] font-medium text-sidebar-muted max-md:block lg:block">
              {group.label}
            </p>
            <div className="flex flex-col gap-1">
              {group.items.map((item) => {
                const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={item.label}
                    className={cn(
                      "flex h-11 items-center gap-3 rounded-md px-3 text-[14px] text-sidebar-muted transition-colors hover:bg-white/8 hover:text-sidebar-text",
                      active && "bg-sidebar-active font-medium text-sidebar-text shadow-card",
                    )}
                  >
                    <Icon className="size-5 shrink-0" aria-hidden="true" />
                    <span className="hidden truncate max-md:inline lg:inline">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="hidden px-3 pb-5 max-md:block lg:block">
        <DormSwitcher
          currentId={currentDormitoryId}
          dormitories={dormitories}
          rooms={rooms}
          tenants={tenants}
        />
      </div>
    </div>
  );
}
