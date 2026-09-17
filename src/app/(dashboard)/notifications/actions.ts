"use server";

import { revalidatePath } from "next/cache";
import { requireSessionDorm } from "@/lib/authz";
import { markAllNotificationsRead, markNotificationRead } from "@/lib/notifications";
import { entityIdSchema } from "@/lib/schemas";

export async function markNotificationReadAction(id: string): Promise<void> {
  id = entityIdSchema.parse(id);
  const session = await requireSessionDorm();
  await markNotificationRead(session.dormitoryId, id);
  revalidatePath("/", "layout");
}

export async function markAllNotificationsReadAction(): Promise<void> {
  const session = await requireSessionDorm();
  await markAllNotificationsRead(session.dormitoryId);
  revalidatePath("/", "layout");
}
