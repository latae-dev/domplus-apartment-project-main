import { redirect } from "next/navigation";
import { cache } from "react";
import type { Plan, UserRole } from "@/generated/prisma";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

export class ForbiddenError extends Error {
  constructor() {
    super("Forbidden");
    this.name = "ForbiddenError";
  }
}

export type SessionDorm = {
  userId: string;
  dormitoryId: string;
  role: UserRole;
  displayName: string;
  avatarUrl: string | null;
};

export type ShellContext = {
  dormitory: { id: string; name: string; plan: Plan };
  user: {
    displayName: string;
    role: UserRole;
    avatarUrl: string | null;
    isPlatformAdmin: boolean;
  };
  rooms: number;
  tenants: number;
  unreadNotifications: number;
  dormitories: Array<{ id: string; name: string; plan: Plan }>;
};

export async function requireApiSession(): Promise<SessionDorm | null> {
  const session = await auth();
  if (!session?.user?.id || !session.user.dormitoryId) {
    return null;
  }
  const membership = await prisma.dormitoryMember.findUnique({
    where: {
      userId_dormitoryId: {
        userId: session.user.id,
        dormitoryId: session.user.dormitoryId,
      },
    },
  });
  if (!membership) {
    return null;
  }
  return {
    userId: session.user.id,
    dormitoryId: session.user.dormitoryId,
    role: membership.role,
    displayName: session.user.displayName,
    avatarUrl: session.user.avatarUrl,
  };
}

export async function requireSessionDorm(): Promise<SessionDorm> {
  const session = await auth();
  if (!session?.user?.id || !session.user.dormitoryId) {
    redirect("/login");
  }

  const membership = await prisma.dormitoryMember.findUnique({
    where: {
      userId_dormitoryId: {
        userId: session.user.id,
        dormitoryId: session.user.dormitoryId,
      },
    },
  });

  if (!membership) {
    throw new ForbiddenError();
  }

  return {
    userId: session.user.id,
    dormitoryId: session.user.dormitoryId,
    role: membership.role,
    displayName: session.user.displayName,
    avatarUrl: session.user.avatarUrl,
  };
}

export const getShellContext = cache(async (userId: string, dormitoryId: string): Promise<ShellContext> => {
  const membership = await prisma.dormitoryMember.findUnique({
    where: { userId_dormitoryId: { userId, dormitoryId } },
    include: { user: true, dormitory: true },
  });

  if (!membership) {
    throw new ForbiddenError();
  }

  const [rooms, activeLeases, unreadNotifications, memberships] = await Promise.all([
    prisma.room.count({ where: { dormitoryId } }),
    prisma.lease.findMany({
      where: { status: "ACTIVE", room: { dormitoryId } },
      select: { tenantId: true },
      distinct: ["tenantId"],
    }),
    prisma.notification.count({ where: { dormitoryId, readAt: null } }),
    prisma.dormitoryMember.findMany({
      where: { userId },
      include: { dormitory: true },
      orderBy: { dormitory: { name: "asc" } },
    }),
  ]);

  return {
    dormitory: {
      id: membership.dormitory.id,
      name: membership.dormitory.name,
      plan: membership.dormitory.plan,
    },
    user: {
      displayName: membership.user.displayName,
      role: membership.role,
      avatarUrl: membership.user.avatarUrl,
      isPlatformAdmin: membership.user.isPlatformAdmin,
    },
    rooms,
    tenants: activeLeases.length,
    unreadNotifications,
    dormitories: memberships.map((item) => ({
      id: item.dormitory.id,
      name: item.dormitory.name,
      plan: item.dormitory.plan,
    })),
  };
});
