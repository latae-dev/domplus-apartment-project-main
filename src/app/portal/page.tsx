import { requirePortalSession } from "@/lib/portal-auth";
import { getPortalOverview } from "@/lib/portal";
import {
  formatBaht,
  formatThaiDateShort,
  fullTenantName,
  satangToBaht,
} from "@/lib/format";
import { th } from "@/lib/i18n/th";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { PortalChatForm, PortalMaintenanceForm } from "./portal-forms";
import { portalSignOutAction } from "./actions";
import { PortalRealtime } from "./portal-realtime";

export default async function PortalPage() {
  const account = await requirePortalSession();
  const tenant = await getPortalOverview(account.tenantId, account.tenant.dormitoryId);
  const lease = tenant.leases[0];

  return (
    <main className="min-h-screen bg-bg">
      <PortalRealtime />
      <header className="border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4 md:px-8">
          <div>
            <p className="text-sm font-medium text-primary">{th.brand}</p>
            <h1 className="text-xl font-semibold">{th.portal.title}</h1>
            <p className="text-sm text-ink-secondary">{fullTenantName(tenant)}</p>
          </div>
          <form action={portalSignOutAction}>
            <button
              className="rounded-md border border-line px-3 py-2 text-sm text-tone-red-solid hover:bg-tone-red-soft"
              type="submit"
            >
              {th.portal.signOut}
            </button>
          </form>
        </div>
      </header>
      <div className="mx-auto max-w-5xl space-y-5 px-4 py-6 md:px-8">
        {!lease ? (
          <SurfaceCard>{th.portal.noActiveLease}</SurfaceCard>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            <SurfaceCard className="bg-linear-to-br from-surface to-primary-soft/50">
              <p className="text-sm text-ink-secondary">{th.portal.room}</p>
              <p className="mt-2 text-4xl font-semibold tracking-tight">{lease.room.number}</p>
              <p className="mt-2 text-sm text-ink-secondary">
                {formatThaiDateShort(lease.startDate)} - {formatThaiDateShort(lease.endDate)}
              </p>
            </SurfaceCard>
            <SurfaceCard>
              <h2 className="mb-3 font-semibold">{th.portal.payments}</h2>
              <ul className="space-y-2 text-sm">
                {lease.payments.map((payment) => (
                  <li key={payment.id} className="flex items-center justify-between gap-3 rounded-md bg-bg px-3 py-2">
                    <span>{payment.period}</span>
                    <span className="flex items-center gap-2">
                      {formatBaht(satangToBaht(payment.amount))}
                      <StatusBadge status={payment.status} />
                    </span>
                  </li>
                ))}
              </ul>
            </SurfaceCard>
            <SurfaceCard>
              <h2 className="mb-3 font-semibold">{th.portal.maintenance}</h2>
              <PortalMaintenanceForm />
              <ul className="mt-4 space-y-2 text-sm">
                {lease.room.maintenance.map((item) => (
                  <li key={item.id} className="flex justify-between gap-2 rounded-md bg-bg px-3 py-2">
                    <span>{item.title}</span>
                    <StatusBadge status={item.status} kind="maintenance" />
                  </li>
                ))}
              </ul>
            </SurfaceCard>
            <SurfaceCard>
              <h2 className="font-semibold">{th.portal.chat}</h2>
              <div className="mt-3 max-h-80 space-y-2 overflow-y-auto rounded-md bg-bg p-3">
                {tenant.conversation?.messages
                  .slice()
                  .reverse()
                  .map((message) => (
                    <p
                      key={message.id}
                      className={`rounded-md p-2.5 text-sm ${
                        message.senderType === "TENANT"
                          ? "ml-8 bg-primary-soft"
                          : "mr-8 bg-surface"
                      }`}
                    >
                      {message.body}
                    </p>
                  ))}
                {!tenant.conversation?.messages.length ? (
                  <p className="text-sm text-ink-muted">{th.portal.emptyChat}</p>
                ) : null}
              </div>
              <PortalChatForm />
            </SurfaceCard>
          </div>
        )}
      </div>
    </main>
  );
}
