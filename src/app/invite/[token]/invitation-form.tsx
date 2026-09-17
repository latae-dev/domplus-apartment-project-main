"use client";

import { useActionState } from "react";
import { fieldClassName, FormError, FormField, PrimaryButton } from "@/components/ui/Form";
import { th } from "@/lib/i18n/th";
import { acceptInvitationAction } from "./actions";

export function InvitationAcceptForm({
  token,
  createAccount,
}: {
  token: string;
  createAccount: boolean;
}) {
  const [state, formAction] = useActionState(acceptInvitationAction, undefined);
  return (
    <form action={formAction} className="mt-5 space-y-4">
      <input type="hidden" name="token" value={token} />
      <FormError message={state?.error} />
      {createAccount ? (
        <>
          <FormField id="displayName" label={th.settings.displayName}>
            <input id="displayName" name="displayName" required className={fieldClassName} />
          </FormField>
          <FormField id="password" label={th.password}>
            <input
              id="password"
              name="password"
              type="password"
              minLength={8}
              required
              className={fieldClassName}
            />
          </FormField>
        </>
      ) : null}
      <PrimaryButton type="submit">
        {createAccount ? th.invitation.createAccount : th.invitation.accept}
      </PrimaryButton>
    </form>
  );
}
