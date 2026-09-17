"use client";

import { useActionState } from "react";
import { fieldClassName, FormError, PrimaryButton } from "@/components/ui/Form";
import { th } from "@/lib/i18n/th";
import { createPortalMaintenanceAction, postTenantChatAction } from "./actions";

export function PortalMaintenanceForm() {
  const [state, formAction] = useActionState(createPortalMaintenanceAction, undefined);
  return (
    <form action={formAction} className="space-y-3">
      <FormError message={state?.error} />
      <input
        name="title"
        required
        maxLength={120}
        placeholder={th.portal.maintenanceTitle}
        className={fieldClassName}
      />
      <PrimaryButton type="submit">{th.portal.sendMaintenance}</PrimaryButton>
    </form>
  );
}

export function PortalChatForm() {
  const [state, formAction] = useActionState(postTenantChatAction, undefined);
  return (
    <form action={formAction} className="mt-3 flex gap-2">
      <FormError message={state?.error} />
      <input
        name="body"
        required
        maxLength={2000}
        placeholder={th.portal.message}
        className={fieldClassName}
      />
      <PrimaryButton type="submit">{th.portal.send}</PrimaryButton>
    </form>
  );
}
