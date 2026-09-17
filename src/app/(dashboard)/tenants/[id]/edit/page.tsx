import { notFound } from "next/navigation";
import { requireSessionDorm } from "@/lib/authz";
import { getTenant } from "@/lib/tenants";
import { TenantForm } from "../../tenant-form";
import { entityIdSchema } from "@/lib/schemas";

export default async function EditTenantPage({ params }: { params: Promise<{ id: string }> }) {
  const id = entityIdSchema.parse((await params).id);
  const session = await requireSessionDorm();
  const tenant = await getTenant(session.dormitoryId, id);
  if (!tenant) {
    notFound();
  }
  return <TenantForm tenant={tenant} />;
}
