import Link from "next/link";
import { Home } from "lucide-react";
import { redirect } from "next/navigation";
import { getPortalSession } from "@/lib/portal-auth";
import { th } from "@/lib/i18n/th";
import { AuthShell } from "@/components/layout/AuthShell";
import { PortalLoginForm } from "./login-form";

export default async function PortalLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await getPortalSession()) {
    redirect("/portal");
  }
  const { error: rawError } = await searchParams;
  const initialError =
    typeof rawError === "string" && rawError.length > 0 ? th.portal.loginError : undefined;
  return (
    <AuthShell eyebrow={th.portal.subtitle}>
      <div className="mb-8 flex items-center gap-3 lg:hidden">
        <span className="flex size-10 items-center justify-center rounded-md bg-primary-soft text-primary">
          <Home className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="font-semibold">{th.brand}</p>
          <p className="text-sm text-ink-secondary">{th.portal.title}</p>
        </div>
      </div>
      <div className="rounded-lg border border-line bg-surface p-7 shadow-card sm:p-8">
        <p className="text-sm font-medium text-primary">{th.portal.title}</p>
        <h1 className="mt-2 text-[28px] font-semibold leading-9">{th.portal.login}</h1>
        <p className="mt-2 text-[15px] text-ink-secondary">{th.portal.subtitle}</p>
        <PortalLoginForm initialError={initialError} />
        <p className="mt-5 text-center text-sm text-ink-secondary">
          <Link href="/login" className="font-medium text-primary hover:underline">
            {th.loginStaffLink}
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
