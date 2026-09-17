import Link from "next/link";
import {
  FileBarChart,
  FilePlus,
  ReceiptText,
  Settings,
  UserPlus,
  Wrench,
} from "lucide-react";
import { th } from "@/lib/i18n/th";
import { SurfaceCard } from "@/components/ui/SurfaceCard";

const ITEMS = [
  { href: "/tenants/new", label: th.quickMenu.addTenant, icon: UserPlus, solid: "bg-tone-green-solid" },
  { href: "/finance/payments/new", label: th.quickMenu.recordPayment, icon: ReceiptText, solid: "bg-tone-blue-solid" },
  { href: "/maintenance/new", label: th.quickMenu.maintenance, icon: Wrench, solid: "bg-tone-purple-solid" },
  { href: "/leases/new", label: th.quickMenu.createLease, icon: FilePlus, solid: "bg-tone-orange-solid" },
  { href: "/reports", label: th.quickMenu.reports, icon: FileBarChart, solid: "bg-tone-teal-solid" },
  { href: "/settings", label: th.quickMenu.settings, icon: Settings, solid: "bg-tone-gray-solid" },
] as const;

export function QuickMenu() {
  return (
    <SurfaceCard>
      <h2 className="mb-3 text-[18px] font-semibold">{th.quickMenu.title}</h2>
      <div className="grid grid-cols-3 gap-3">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex h-[92px] flex-col items-center justify-center gap-2 rounded-md border border-line bg-bg text-center transition hover:border-primary/30 hover:bg-surface hover:shadow-hover"
            >
              <span className={`flex size-9 items-center justify-center rounded-md text-white ${item.solid}`}>
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <span className="text-[12px] leading-4">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </SurfaceCard>
  );
}
