"use client";

import { useActionState } from "react";
import { fieldClassName, FormActions, FormError, FormField } from "@/components/ui/Form";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { th } from "@/lib/i18n/th";
import { createTenantAction, updateTenantAction } from "./actions";

type TenantValues = {
  id: string;
  title: string;
  firstName: string;
  lastName: string;
  gender: "MALE" | "FEMALE" | "UNSPECIFIED";
  phone: string | null;
};

export function TenantForm({ tenant }: { tenant?: TenantValues }) {
  const action = tenant ? updateTenantAction.bind(null, tenant.id) : createTenantAction;
  const [state, formAction] = useActionState(action, undefined);

  return (
    <SurfaceCard className="max-w-xl space-y-4">
      <h1 className="text-[18px] font-semibold">{tenant ? th.crud.editTenant : th.crud.addTenant}</h1>
      <FormError message={state?.error} />
      <form action={formAction} className="space-y-4">
        <FormField id="title" label={th.crud.tenantTitle}>
          <select id="title" name="title" defaultValue={tenant?.title ?? "น.ส."} className={fieldClassName}>
            <option value="นาย">นาย</option>
            <option value="นาง">นาง</option>
            <option value="น.ส.">น.ส.</option>
          </select>
        </FormField>
        <FormField id="firstName" label={th.crud.firstName}>
          <input id="firstName" name="firstName" required defaultValue={tenant?.firstName} className={fieldClassName} />
        </FormField>
        <FormField id="lastName" label={th.crud.lastName}>
          <input id="lastName" name="lastName" required defaultValue={tenant?.lastName} className={fieldClassName} />
        </FormField>
        <FormField id="gender" label={th.crud.genderLabel}>
          <select id="gender" name="gender" defaultValue={tenant?.gender ?? "UNSPECIFIED"} className={fieldClassName}>
            <option value="FEMALE">{th.gender.FEMALE}</option>
            <option value="MALE">{th.gender.MALE}</option>
            <option value="UNSPECIFIED">{th.gender.UNSPECIFIED}</option>
          </select>
        </FormField>
        <FormField id="phone" label={th.crud.phone}>
          <input id="phone" name="phone" defaultValue={tenant?.phone ?? ""} className={fieldClassName} />
        </FormField>
        <FormActions cancelHref={tenant ? `/tenants/${tenant.id}` : "/tenants"} submitLabel={th.save} />
      </form>
    </SurfaceCard>
  );
}
