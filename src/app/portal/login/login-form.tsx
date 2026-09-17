"use client";

import { useActionState } from "react";
import { fieldClassName, FormError, FormField, PrimaryButton } from "@/components/ui/Form";
import { th } from "@/lib/i18n/th";
import { portalLoginAction } from "./actions";

export function PortalLoginForm({ initialError }: { initialError?: string }) {
  const [state, formAction] = useActionState(
    portalLoginAction,
    initialError ? { error: initialError } : undefined,
  );
  return (
    <form action={formAction} className="mt-5 space-y-4">
      <FormError message={state?.error} />
      <FormField id="email" label={th.portal.email}>
        <input id="email" name="email" type="email" required className={fieldClassName} />
      </FormField>
      <FormField id="password" label={th.portal.password}>
        <input id="password" name="password" type="password" required className={fieldClassName} />
      </FormField>
      <PrimaryButton type="submit" className="w-full">
        {th.portal.login}
      </PrimaryButton>
    </form>
  );
}
