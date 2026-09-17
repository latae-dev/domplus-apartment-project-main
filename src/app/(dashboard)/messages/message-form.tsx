"use client";

import { useActionState } from "react";
import { fieldClassName, FormError, PrimaryButton } from "@/components/ui/Form";
import { th } from "@/lib/i18n/th";
import { createMessageAction } from "./actions";

export function MessageComposer() {
  const [state, formAction] = useActionState(createMessageAction, undefined);

  return (
    <form action={formAction} className="space-y-3">
      <FormError message={state?.error} />
      <label className="block text-sm font-medium" htmlFor="body">
        {th.messages.title}
        <textarea
          id="body"
          name="body"
          required
          rows={3}
          placeholder={th.messages.placeholder}
          className={fieldClassName}
        />
      </label>
      <PrimaryButton type="submit">{th.messages.send}</PrimaryButton>
    </form>
  );
}
