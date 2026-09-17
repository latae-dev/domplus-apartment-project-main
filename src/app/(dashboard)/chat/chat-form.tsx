"use client";

import { useActionState } from "react";
import { fieldClassName, FormError, PrimaryButton } from "@/components/ui/Form";
import { th } from "@/lib/i18n/th";
import { postStaffChatAction } from "./actions";

export function StaffChatForm({ conversationId }: { conversationId: string }) {
  const [state, formAction] = useActionState(
    postStaffChatAction.bind(null, conversationId),
    undefined,
  );
  return (
    <form action={formAction} className="space-y-2">
      <FormError message={state?.error} />
      <div className="flex gap-2">
        <input
          name="body"
          required
          maxLength={2000}
          placeholder={th.portal.message}
          className={fieldClassName}
        />
        <PrimaryButton type="submit">{th.portal.send}</PrimaryButton>
      </div>
    </form>
  );
}
