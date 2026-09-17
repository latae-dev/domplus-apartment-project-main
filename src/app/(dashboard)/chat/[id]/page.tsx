import { notFound, redirect } from "next/navigation";
import { requireSessionDorm } from "@/lib/authz";
import { getStaffConversation } from "@/lib/portal";
import { entityIdSchema } from "@/lib/schemas";

export default async function StaffConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireSessionDorm();
  const id = entityIdSchema.parse((await params).id);
  const conversation = await getStaffConversation(session.dormitoryId, id);
  if (!conversation) {
    notFound();
  }
  redirect(`/?inbox=chat&c=${id}`);
}
