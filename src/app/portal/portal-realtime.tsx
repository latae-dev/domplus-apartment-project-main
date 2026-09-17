"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { markTenantConversationReadAction } from "./actions";

export function PortalRealtime() {
  const router = useRouter();
  useEffect(() => {
    void markTenantConversationReadAction();
    const source = new EventSource("/api/portal/events");
    source.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data) as { type?: string };
        if (payload.type === "chat" || payload.type === "message") {
          router.refresh();
          void markTenantConversationReadAction();
        }
      } catch {
        // Ignore malformed process-local events.
      }
    };
    return () => source.close();
  }, [router]);
  return null;
}
