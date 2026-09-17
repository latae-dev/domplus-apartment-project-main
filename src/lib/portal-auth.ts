import { createHmac, timingSafeEqual } from "node:crypto";
import { compare } from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

const COOKIE_NAME = "dormplus_portal";
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;

function secret(): string {
  const value = process.env.PORTAL_AUTH_SECRET ?? process.env.AUTH_SECRET;
  if (!value) {
    throw new Error("PORTAL_AUTH_SECRET or AUTH_SECRET is required");
  }
  return value;
}

function signature(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

function encodeSession(accountId: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      accountId,
      expiresAt: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    }),
  ).toString("base64url");
  return `${payload}.${signature(payload)}`;
}

function decodeSession(value: string): { accountId: string } | null {
  const [payload, providedSignature] = value.split(".");
  if (!payload || !providedSignature) {
    return null;
  }
  const expected = signature(payload);
  const left = Buffer.from(providedSignature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString()) as {
      accountId?: unknown;
      expiresAt?: unknown;
    };
    if (
      typeof decoded.accountId !== "string" ||
      typeof decoded.expiresAt !== "number" ||
      decoded.expiresAt <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return { accountId: decoded.accountId };
  } catch {
    return null;
  }
}

export async function portalLogin(email: string, password: string): Promise<boolean> {
  const account = await prisma.tenantAccount.findUnique({
    where: { email: email.trim().toLowerCase() },
  });
  if (!account || !(await compare(password, account.passwordHash))) {
    return false;
  }
  const store = await cookies();
  store.set(COOKIE_NAME, encodeSession(account.id), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  return true;
}

export async function setPortalSession(accountId: string): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, encodeSession(accountId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function portalSignOut(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getPortalSession() {
  const value = (await cookies()).get(COOKIE_NAME)?.value;
  const decoded = value ? decodeSession(value) : null;
  if (!decoded) {
    return null;
  }
  return prisma.tenantAccount.findUnique({
    where: { id: decoded.accountId },
    include: { tenant: true },
  });
}

export async function requirePortalSession() {
  const account = await getPortalSession();
  if (!account) {
    redirect("/portal/login");
  }
  return account;
}
