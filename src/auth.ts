import { compare } from "bcryptjs";
import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import { prisma } from "@/lib/db";
import {
  clearLoginThrottle,
  isLoginBlocked,
  recordLoginFailure,
} from "@/lib/login-throttle";
import type { UserRole } from "@/generated/prisma";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      displayName: string;
      role: UserRole;
      dormitoryId: string;
      isPlatformAdmin: boolean;
      avatarUrl: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    displayName: string;
    role: UserRole;
    dormitoryId: string;
    avatarUrl: string | null;
    isPlatformAdmin: boolean;
  }
}

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const { handlers, auth, signIn, signOut, unstable_update } = NextAuth({
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (raw, request) => {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) {
          return null;
        }
        const forwarded = request.headers.get("x-forwarded-for");
        const ip = forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
        if (await isLoginBlocked(parsed.data.email, ip)) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
        });
        if (!user) {
          await recordLoginFailure(parsed.data.email, ip);
          return null;
        }

        const valid = await compare(parsed.data.password, user.passwordHash);
        if (!valid) {
          await recordLoginFailure(parsed.data.email, ip);
          return null;
        }

        const membership = await prisma.dormitoryMember.findFirst({
          where: { userId: user.id },
          orderBy: { dormitoryId: "asc" },
        });
        if (!membership) {
          return null;
        }
        await clearLoginThrottle(parsed.data.email, ip);

        return {
          id: user.id,
          email: user.email,
          name: user.displayName,
          displayName: user.displayName,
          role: membership.role,
          dormitoryId: membership.dormitoryId,
          avatarUrl: user.avatarUrl,
          isPlatformAdmin: user.isPlatformAdmin,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.displayName = user.displayName;
        token.role = user.role;
        token.dormitoryId = user.dormitoryId;
        token.avatarUrl = user.avatarUrl;
        token.isPlatformAdmin = user.isPlatformAdmin;
      }
      if (trigger === "update" && session) {
        const next = ("user" in session && session.user ? session.user : session) as {
          dormitoryId?: string;
          displayName?: string;
          avatarUrl?: string | null;
          role?: UserRole;
        };
        if (typeof token.id === "string" && typeof next.dormitoryId === "string") {
          const membership = await prisma.dormitoryMember.findUnique({
            where: {
              userId_dormitoryId: {
                userId: token.id,
                dormitoryId: next.dormitoryId,
              },
            },
          });
          if (!membership) {
            throw new Error("FORBIDDEN_DORM");
          }
          token.dormitoryId = membership.dormitoryId;
          token.role = membership.role;
        }
        if (
          typeof token.id === "string" &&
          (typeof next.displayName === "string" || next.avatarUrl !== undefined)
        ) {
          const currentUser = await prisma.user.findUnique({
            where: { id: token.id },
            select: { displayName: true, avatarUrl: true },
          });
          if (currentUser) {
            token.displayName = currentUser.displayName;
            token.avatarUrl = currentUser.avatarUrl;
          }
        }
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id as string;
      session.user.displayName = token.displayName as string;
      session.user.role = token.role as UserRole;
      session.user.dormitoryId = token.dormitoryId as string;
      session.user.avatarUrl = (token.avatarUrl as string | null) ?? null;
      session.user.isPlatformAdmin = token.isPlatformAdmin === true;
      return session;
    },
  },
});
