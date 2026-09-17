import { requireSessionDorm } from "@/lib/authz";
import { listActiveLeases } from "@/lib/leases";
import { bangkokMonthRange } from "@/lib/kpi";
import { PaymentForm } from "../../payment-form";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { th } from "@/lib/i18n/th";
import { entityIdSchema } from "@/lib/schemas";

export default async function NewPaymentPage({
  searchParams,
}: {
  searchParams: Promise<{ leaseId?: string }>;
}) {
  const session = await requireSessionDorm();
  const params = await searchParams;
  const leaseId = entityIdSchema.optional().catch(undefined).parse(params.leaseId);
  const leases = await listActiveLeases(session.dormitoryId);
  if (leases.length === 0) {
    return (
      <SurfaceCard>
        <h1 className="text-[18px] font-semibold">{th.crud.addPayment}</h1>
        <p className="mt-2 text-sm text-ink-secondary">{th.crud.emptyLeases}</p>
      </SurfaceCard>
    );
  }
  const period = bangkokMonthRange(new Date(), 0).period;
  return <PaymentForm leases={leases} defaultLeaseId={leaseId} defaultPeriod={period} />;
}
