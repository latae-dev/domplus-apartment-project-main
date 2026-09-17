"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { markStaffConversationReadAction } from "./actions";

export function ChatRealtime({
  conversationId,
  onChat,
}: {
  conversationId: string;
  onChat?: () => void;
}) {
  const router = useRouter();
  const onChatRef = useRef(onChat);

  useEffect(() => {
    onChatRef.current = onChat;
  }, [onChat]);

  useEffect(() => {
    void markStaffConversationReadAction(conversationId);
    const source = new EventSource("/api/notifications/stream");
    source.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data) as { type?: string };
        if (payload.type === "chat") {
          router.refresh();
          onChatRef.current?.();
          void markStaffConversationReadAction(conversationId);
        }
      } catch {
        // Ignore malformed process-local events.
      }
    };
    return () => source.close();
  }, [conversationId, router]);
  return null;
}
