"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma";
import { actionErrorMessage, rethrowRedirect } from "@/lib/action-error";
import { requireSessionDorm } from "@/lib/authz";
import { createRoom, deleteRoom, updateRoom } from "@/lib/rooms";
import { entityIdSchema, roomFormSchema } from "@/lib/schemas";
import { th } from "@/lib/i18n/th";

function parseRoom(formData: FormData) {
  return roomFormSchema.safeParse({
    number: formData.get("number"),
    floor: formData.get("floor"),
    monthlyRentBaht: formData.get("monthlyRentBaht"),
    coverImageUrl: String(formData.get("coverImageUrl") ?? ""),
  });
}

export async function createRoomAction(
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  const session = await requireSessionDorm();
  const parsed = parseRoom(formData);
  if (!parsed.success) {
    return { error: th.errors.invalid };
  }
  try {
    const room = await createRoom(session.dormitoryId, {
      ...parsed.data,
      coverImageUrl: parsed.data.coverImageUrl || null,
    });
    revalidatePath("/rooms");
    redirect(`/rooms/${room.id}`);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: th.errors.duplicateRoom };
    }
    rethrowRedirect(error);
    return { error: actionErrorMessage(error) };
  }
}

export async function updateRoomAction(
  id: string,
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  id = entityIdSchema.parse(id);
  const session = await requireSessionDorm();
  const parsed = parseRoom(formData);
  if (!parsed.success) {
    return { error: th.errors.invalid };
  }
  try {
    await updateRoom(session.dormitoryId, id, {
      ...parsed.data,
      coverImageUrl: parsed.data.coverImageUrl || null,
    });
    revalidatePath("/rooms");
    redirect(`/rooms/${id}`);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: th.errors.duplicateRoom };
    }
    rethrowRedirect(error);
    return { error: actionErrorMessage(error) };
  }
}

export async function deleteRoomAction(id: string): Promise<void> {
  id = entityIdSchema.parse(id);
  const session = await requireSessionDorm();
  await deleteRoom(session.dormitoryId, session.userId, id, session.role);
  revalidatePath("/rooms");
  redirect("/rooms");
}
