import { EventEmitter } from "node:events";

/** In-process only: events stay on this Node process (no Redis). */

export type DormRealtimeEvent =
  | { type: "unread"; unread: number }
  | { type: "message" }
  | { type: "chat" }
  | { type: "ping" };

const hub = new EventEmitter();
hub.setMaxListeners(200);

export function publishDormEvent(dormitoryId: string, event: DormRealtimeEvent): void {
  hub.emit(dormitoryId, event);
}

export function subscribeDorm(
  dormitoryId: string,
  listener: (event: DormRealtimeEvent) => void,
): () => void {
  hub.on(dormitoryId, listener);
  return () => {
    hub.off(dormitoryId, listener);
  };
}
