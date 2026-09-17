"use client";

import { useActionState } from "react";
import { fieldClassName, FormError, FormField, PrimaryButton } from "@/components/ui/Form";
import { th } from "@/lib/i18n/th";
import { setPortalPasswordAction } from "./token-actions";

export function PortalPasswordTokenForm({
  token,
  type,
}: {
  token: string;
  type: "INVITE" | "RESET";
}) {
  const [state, formAction] = useActionState(
    setPortalPasswordAction.bind(null, type),
    undefined,
  );
  return (
    <form action={formAction} className="mt-5 space-y-4">
      <input type="hidden" name="token" value={token} />
      <FormError message={state?.error} />
      <FormField id="password" label={th.portal.password}>
        <input
          id="password"
          name="password"
          type="password"
          minLength={8}
          required
          className={fieldClassName}
        />
      </FormField>
      <PrimaryButton type="submit">
        {type === "INVITE" ? th.portal.setPassword : th.portal.resetPassword}
      </PrimaryButton>
    </form>
  );
}
