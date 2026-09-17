import { notFound } from "next/navigation";
import { requireSessionDorm } from "@/lib/authz";
import { getPayment } from "@/lib/finance";
import { listActiveLeases } from "@/lib/leases";
import { PaymentForm } from "../../../payment-form";
import { entityIdSchema } from "@/lib/schemas";

export default async function EditPaymentPage({ params }: { params: Promise<{ id: string }> }) {
  const id = entityIdSchema.parse((await params).id);
  const session = await requireSessionDorm();
  const payment = await getPayment(session.dormitoryId, id);
  if (!payment || payment.status === "PAID") {
    notFound();
  }
  const leases = await listActiveLeases(session.dormitoryId);
  const leaseOptions = leases.some((lease) => lease.id === payment.leaseId)
    ? leases
    : [payment.lease, ...leases];
  return <PaymentForm leases={leaseOptions} payment={payment} />;
}
