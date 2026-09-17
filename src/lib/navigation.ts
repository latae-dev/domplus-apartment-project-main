import {
  BedDouble,
  CircleDollarSign,
  FileBarChart,
  FileText,
  Home,
  Settings,
  Users,
  Wrench,
} from "lucide-react";
import { th } from "@/lib/i18n/th";

export const NAV_GROUPS = [
  {
    id: "overview",
    label: th.navGroup.overview,
    items: [
      { href: "/", label: th.nav.home, icon: Home },
      { href: "/reports", label: th.nav.reports, icon: FileBarChart },
    ],
  },
  {
    id: "daily",
    label: th.navGroup.daily,
    items: [
      { href: "/rooms", label: th.nav.rooms, icon: BedDouble },
      { href: "/tenants", label: th.nav.tenants, icon: Users },
      { href: "/leases", label: th.nav.leases, icon: FileText },
      { href: "/finance", label: th.nav.finance, icon: CircleDollarSign },
      { href: "/maintenance", label: th.nav.maintenance, icon: Wrench },
    ],
  },
  {
    id: "team",
    label: th.navGroup.team,
    items: [{ href: "/settings", label: th.nav.settings, icon: Settings }],
  },
] as const;
