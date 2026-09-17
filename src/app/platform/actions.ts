"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { planFormSchema } from "@/lib/schemas";
import { updateDormitoryPlan } from "@/lib/platform-admin";

export async function updatePlanAction(formData: FormData): Promise<void> {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("FORBIDDEN_ROLE");
  }
  const parsed = planFormSchema.parse({
    dormitoryId: formData.get("dormitoryId"),
    plan: formData.get("plan"),
  });
  await updateDormitoryPlan(session.user.id, parsed.dormitoryId, parsed.plan);
  revalidatePath("/platform");
}
