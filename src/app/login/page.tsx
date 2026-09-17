import Link from "next/link";
import { Home } from "lucide-react";
import { th } from "@/lib/i18n/th";
import { AuthShell } from "@/components/layout/AuthShell";
import { staffLoginAction } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}) {
  const { error: rawError, callbackUrl: rawCallbackUrl } = await searchParams;
  const error = typeof rawError === "string" && rawError.length <= 100 ? rawError : undefined;
  const callbackUrl =
    typeof rawCallbackUrl === "string" &&
    rawCallbackUrl.startsWith("/") &&
    !rawCallbackUrl.startsWith("//")
      ? rawCallbackUrl
      : "/";
  const showDemoCredentials = process.env.NODE_ENV === "development";

  return (
    <AuthShell>
      <div className="mb-8 flex items-center gap-3 lg:hidden">
        <span className="flex size-10 items-center justify-center rounded-md bg-primary-soft text-primary">
          <Home className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="font-semibold">{th.brand}</p>
          <p className="text-sm text-ink-secondary">{th.tagline}</p>
        </div>
      </div>
      <form action={staffLoginAction} className="rounded-lg border border-line bg-surface p-7 shadow-card sm:p-8">
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
        <p className="text-sm font-medium text-primary">{th.role.OWNER}</p>
        <h1 className="mt-2 text-[28px] font-semibold leading-9">{th.loginTitle}</h1>
        <p className="mt-2 text-[15px] text-ink-secondary">{th.loginSubtitle}</p>
        {error ? (
          <p className="mt-4 rounded-md bg-tone-red-soft px-3 py-2 text-sm text-tone-red-solid">
            {th.loginError}
          </p>
        ) : null}
        <label className="mt-6 block text-sm font-medium" htmlFor="email">
          {th.email}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={showDemoCredentials ? "natee@suksan.local" : undefined}
          className="mt-1.5 w-full rounded-md border border-line px-3 py-2.5"
        />
        <label className="mt-4 block text-sm font-medium" htmlFor="password">
          {th.password}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          defaultValue={showDemoCredentials ? "dormplus123" : undefined}
          className="mt-1.5 w-full rounded-md border border-line px-3 py-2.5"
        />
        <button
          type="submit"
          className="mt-6 w-full rounded-md bg-primary px-4 py-3 font-medium text-white hover:bg-primary-hover"
        >
          {th.signIn}
        </button>
        <p className="mt-5 text-center text-sm text-ink-secondary">
          <Link href="/portal/login" className="font-medium text-primary hover:underline">
            {th.loginPortalLink}
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
