"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireSessionDorm } from "@/lib/authz";
import { switchDormitory } from "@/lib/dormitories";
import { dormSwitchSchema } from "@/lib/schemas";

export async function switchDormitoryAction(formData: FormData): Promise<void> {
  const session = await requireSessionDorm();
  const parsed = dormSwitchSchema.safeParse({ dormitoryId: formData.get("dormitoryId") });
  if (!parsed.success || parsed.data.dormitoryId === session.dormitoryId) {
    return;
  }
  await switchDormitory(session.userId, parsed.data.dormitoryId);
  revalidatePath("/");
  redirect("/");
}
