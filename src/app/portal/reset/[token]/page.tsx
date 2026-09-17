import { getTenantPortalToken } from "@/lib/portal-tokens";
import { th } from "@/lib/i18n/th";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { PortalPasswordTokenForm } from "../../password-token-form";

export default async function PortalResetPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const token = (await params).token;
  const item = /^[A-Za-z0-9_-]{32,256}$/.test(token)
    ? await getTenantPortalToken(token, "RESET")
    : null;
  return (
    <main className="flex min-h-screen items-center justify-center bg-bg p-5">
      <SurfaceCard className="w-full max-w-md">
        <h1 className="text-xl font-semibold">{th.portal.resetPassword}</h1>
        {item ? (
          <PortalPasswordTokenForm token={token} type="RESET" />
        ) : (
          <p className="mt-3 text-sm text-tone-red-solid">{th.errors.portalTokenInvalid}</p>
        )}
      </SurfaceCard>
    </main>
  );
}
