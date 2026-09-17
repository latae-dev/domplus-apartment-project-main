import type { NotificationType, PaymentStatus, Plan, RoomStatus, UserRole } from "@/generated/prisma";

export type MoneyChange = {
  value: number;
  changePct: number | null;
};

export type DashboardSummary = {
  dormitory: {
    id: string;
    name: string;
    plan: Plan;
  };
  user: {
    displayName: string;
    role: UserRole;
    avatarUrl: string | null;
  };
  unreadNotifications: number;
  rooms: {
    total: number;
    occupied: number;
    vacant: number;
    occupancyPct: number;
  };
  tenants: {
    total: number;
    male: number;
    female: number;
  };
  finance: {
    income: MoneyChange;
    expense: MoneyChange;
    profit: MoneyChange;
    chart: Array<{ period: string; income: number; expense: number }>;
  };
  maintenance: {
    open: number;
    inProgress: number;
    pending: number;
  };
  latestRooms: Array<{
    id: string;
    number: string;
    floor: number;
    monthlyRent: number;
    status: RoomStatus;
    coverImageUrl: string | null;
    tenantName: string | null;
    leaseEndDate: string | null;
  }>;
  recentPayments: Array<{
    id: string;
    tenantName: string;
    avatarUrl: string | null;
    roomNumber: string;
    amount: number;
    status: PaymentStatus;
    paidAt: string;
  }>;
  notifications: Array<{
    id: string;
    type: NotificationType;
    title: string;
    body: string;
    href: string | null;
    readAt: string | null;
    createdAt: string;
  }>;
};
