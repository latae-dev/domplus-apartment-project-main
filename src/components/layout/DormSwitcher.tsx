"use client";

import { useId } from "react";
import { Home } from "lucide-react";
import { switchDormitoryAction } from "@/app/(dashboard)/actions";
import { th } from "@/lib/i18n/th";
import type { Plan } from "@/generated/prisma";

export function DormSwitcher({
  currentId,
  dormitories,
  rooms,
  tenants,
}: {
  currentId: string;
  dormitories: Array<{ id: string; name: string; plan: Plan }>;
  rooms: number;
  tenants: number;
}) {
  const current = dormitories.find((item) => item.id === currentId) ?? dormitories[0];
  const selectId = useId();
  if (!current) {
    return null;
  }

  return (
    <div className="rounded-md border border-white/10 bg-sidebar-card p-3">
      <div className="flex items-center gap-2">
        <span className="flex size-8 items-center justify-center rounded-full bg-white text-primary">
          <Home className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          {dormitories.length > 1 ? (
            <form action={switchDormitoryAction}>
              <label className="sr-only" htmlFor={selectId}>
                {th.settings.switchDorm}
              </label>
              <select
                id={selectId}
                name="dormitoryId"
                defaultValue={current.id}
                className="w-full truncate rounded-md border-0 bg-white/10 px-2 py-1 text-[14px] font-semibold text-white"
                onChange={(event) => event.currentTarget.form?.requestSubmit()}
              >
                {dormitories.map((item) => (
                  <option key={item.id} value={item.id} className="text-ink">
                    {item.name}
                  </option>
                ))}
              </select>
            </form>
          ) : (
            <p className="truncate text-[14px] font-semibold">{current.name}</p>
          )}
          <p className="text-[11px] text-white/80">{th.sidebarRoomsTenants(rooms, tenants)}</p>
        </div>
      </div>
      <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-[11px] text-primary">
        <span className="size-1.5 rounded-full bg-primary" />
        {th.plan[current.plan]}
      </span>
    </div>
  );
}
