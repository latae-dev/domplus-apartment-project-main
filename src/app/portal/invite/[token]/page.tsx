import { getTenantPortalToken } from "@/lib/portal-tokens";
import { th } from "@/lib/i18n/th";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { PortalPasswordTokenForm } from "../../password-token-form";

export default async function PortalInvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const token = (await params).token;
  const item = /^[A-Za-z0-9_-]{32,256}$/.test(token)
    ? await getTenantPortalToken(token, "INVITE")
    : null;
  return (
    <main className="flex min-h-screen items-center justify-center bg-bg p-5">
      <SurfaceCard className="w-full max-w-md">
        <h1 className="text-xl font-semibold">{th.portal.title}</h1>
        {item ? (
          <>
            <p className="mt-2 text-sm text-ink-secondary">
              {item.email} · {item.tenant.dormitory.name}
            </p>
            <PortalPasswordTokenForm token={token} type="INVITE" />
          </>
        ) : (
          <p className="mt-3 text-sm text-tone-red-solid">{th.errors.portalTokenInvalid}</p>
        )}
      </SurfaceCard>
    </main>
  );
}
