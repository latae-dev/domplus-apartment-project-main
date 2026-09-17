"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function RealtimeRefresh({ dormitoryId }: { dormitoryId: string }) {
  const router = useRouter();

  useEffect(() => {
    const source = new EventSource("/api/notifications/stream");
    source.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data) as { type?: string };
        if (payload.type === "unread" || payload.type === "message" || payload.type === "chat") {
          router.refresh();
        }
      } catch {
        /* ignore malformed payloads */
      }
    };
    return () => {
      source.close();
    };
  }, [dormitoryId, router]);

  return null;
}
