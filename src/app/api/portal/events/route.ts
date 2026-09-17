import { getPortalSession } from "@/lib/portal-auth";
import { subscribeDorm, type DormRealtimeEvent } from "@/lib/realtime";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const account = await getPortalSession();
  if (!account) {
    return new Response("Unauthorized", { status: 401 });
  }
  const encoder = new TextEncoder();
  let unsubscribe = (): void => undefined;
  let ping: ReturnType<typeof setInterval> | undefined;
  const stream = new ReadableStream({
    start(controller) {
      const send = (event: DormRealtimeEvent) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };
      unsubscribe = subscribeDorm(account.tenant.dormitoryId, send);
      send({ type: "ping" });
      ping = setInterval(() => send({ type: "ping" }), 20_000);
      request.signal.addEventListener("abort", () => {
        if (ping) clearInterval(ping);
        unsubscribe();
      });
    },
    cancel() {
      if (ping) clearInterval(ping);
      unsubscribe();
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
