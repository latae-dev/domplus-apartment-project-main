"use client";

import { useActionState, useEffect } from "react";
import { fieldClassName, FormError, PrimaryButton } from "@/components/ui/Form";
import { th } from "@/lib/i18n/th";
import { startStaffChatAction } from "@/app/(dashboard)/chat/actions";
import type { InboxChatRecipient } from "@/components/inbox/types";

export function StartStaffChatForm({
  recipients,
  onStarted,
}: {
  recipients: InboxChatRecipient[];
  onStarted: (conversationId: string) => void;
}) {
  const [state, formAction] = useActionState(startStaffChatAction, undefined);

  useEffect(() => {
    if (state?.conversationId) {
      onStarted(state.conversationId);
    }
  }, [onStarted, state?.conversationId]);

  if (recipients.length === 0) {
    return <p className="text-[12px] text-ink-muted">{th.inbox.noPortalRecipients}</p>;
  }

  return (
    <form action={formAction} className="space-y-3">
      <FormError message={state?.error} />
      <label className="block text-sm font-medium" htmlFor="tenantId">
        {th.inbox.selectTenant}
        <select id="tenantId" name="tenantId" required className={fieldClassName} defaultValue="">
          <option value="" disabled>
            {th.inbox.selectTenant}
          </option>
          {recipients.map((recipient) => (
            <option key={recipient.tenantId} value={recipient.tenantId}>
              {recipient.roomNumber
                ? `${recipient.tenantName} · ${recipient.roomNumber}`
                : recipient.tenantName}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-medium" htmlFor="staff-chat-body">
        {th.portal.message}
        <textarea
          id="staff-chat-body"
          name="body"
          required
          rows={3}
          maxLength={2000}
          placeholder={th.inbox.startPlaceholder}
          className={fieldClassName}
        />
      </label>
      <PrimaryButton type="submit">{th.inbox.startChat}</PrimaryButton>
    </form>
  );
}
