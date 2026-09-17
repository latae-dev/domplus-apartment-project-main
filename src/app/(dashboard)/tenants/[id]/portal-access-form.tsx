"use client";

import { useActionState } from "react";
import { fieldClassName, FormError, PrimaryButton } from "@/components/ui/Form";
import { th } from "@/lib/i18n/th";
import { createPortalTokenAction } from "../actions";

export function PortalAccessForm({
  tenantId,
  accountEmail,
}: {
  tenantId: string;
  accountEmail?: string | null;
}) {
  const [state, formAction] = useActionState(
    createPortalTokenAction.bind(null, tenantId),
    undefined,
  );
  return (
    <form action={formAction} className="space-y-3">
      <FormError message={state?.error} />
      {state?.url ? (
        <p className="rounded-md bg-primary-soft p-3 text-sm text-primary">
          {th.portal.link}:{" "}
          <a href={state.url} className="font-medium underline">
            {state.url}
          </a>
        </p>
      ) : null}
      <input
        name="email"
        type="email"
        required
        readOnly={Boolean(accountEmail)}
        defaultValue={accountEmail ?? ""}
        placeholder={th.portal.email}
        className={fieldClassName}
      />
      <input type="hidden" name="type" value={accountEmail ? "RESET" : "INVITE"} />
      <PrimaryButton type="submit">
        {accountEmail ? th.portal.reset : th.portal.invite}
      </PrimaryButton>
    </form>
  );
}
