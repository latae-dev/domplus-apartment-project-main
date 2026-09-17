"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { signOut } from "@/auth";
import { actionErrorMessage, rethrowRedirect } from "@/lib/action-error";
import { requireSessionDorm } from "@/lib/authz";
import { createDormitory } from "@/lib/dormitories";
import {
  changePassword,
  removeDormMember,
  updateDormMemberRole,
  updateDormName,
  updateProfile,
} from "@/lib/settings";
import { createDormInvitation } from "@/lib/invitations";
import {
  createDormFormSchema,
  dormNameFormSchema,
  entityIdSchema,
  invitationFormSchema,
  memberRoleFormSchema,
  passwordFormSchema,
  profileFormSchema,
} from "@/lib/schemas";
import { th } from "@/lib/i18n/th";

export async function updateProfileAction(
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  void _prev;
  const session = await requireSessionDorm();
  const parsed = profileFormSchema.safeParse({
    displayName: formData.get("displayName"),
    avatarUrl: formData.get("avatarUrl"),
  });
  if (!parsed.success) {
    return { error: th.errors.invalid };
  }
  try {
    await updateProfile(session.userId, session.dormitoryId, parsed.data);
    revalidatePath("/settings");
    revalidatePath("/");
    return {};
  } catch (error) {
    rethrowRedirect(error);
    return { error: actionErrorMessage(error) };
  }
}

export async function changePasswordAction(
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  const session = await requireSessionDorm();
  const parsed = passwordFormSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
  });
  if (!parsed.success) {
    return { error: th.errors.invalid };
  }
  try {
    await changePassword(session.userId, parsed.data.currentPassword, parsed.data.newPassword);
    return {};
  } catch (error) {
    rethrowRedirect(error);
    return { error: actionErrorMessage(error) };
  }
}

export async function updateDormNameAction(
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  const session = await requireSessionDorm();
  const parsed = dormNameFormSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    return { error: th.errors.invalid };
  }
  try {
    await updateDormName(session.dormitoryId, parsed.data.name, session.role);
    revalidatePath("/settings");
    revalidatePath("/");
    return {};
  } catch (error) {
    rethrowRedirect(error);
    return { error: actionErrorMessage(error) };
  }
}

export async function createInvitationAction(
  _prev: { error?: string; invitationUrl?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string; invitationUrl?: string }> {
  const session = await requireSessionDorm();
  const parsed = invitationFormSchema.safeParse({
    email: formData.get("email"),
    role: formData.get("role"),
  });
  if (!parsed.success) {
    return { error: th.errors.invalid };
  }
  try {
    const invitation = await createDormInvitation(
      session.dormitoryId,
      session.userId,
      session.role,
      parsed.data,
    );
    revalidatePath("/settings");
    return { invitationUrl: `/invite/${invitation.token}` };
  } catch (error) {
    rethrowRedirect(error);
    return { error: actionErrorMessage(error) };
  }
}

export async function updateMemberRoleAction(
  userId: string,
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  const session = await requireSessionDorm();
  const parsed = memberRoleFormSchema.safeParse({
    userId,
    role: formData.get("role"),
  });
  if (!parsed.success) {
    return { error: th.errors.invalid };
  }
  try {
    await updateDormMemberRole(
      session.dormitoryId,
      session.userId,
      session.role,
      parsed.data.userId,
      parsed.data.role,
    );
    revalidatePath("/settings");
    return {};
  } catch (error) {
    return { error: actionErrorMessage(error) };
  }
}

export async function removeMemberAction(
  userId: string,
  _prev: { error?: string } | undefined,
): Promise<{ error?: string }> {
  void _prev;
  const session = await requireSessionDorm();
  const parsedUserId = entityIdSchema.safeParse(userId);
  if (!parsedUserId.success) {
    return { error: th.errors.invalid };
  }
  try {
    await removeDormMember(
      session.dormitoryId,
      session.userId,
      session.role,
      parsedUserId.data,
    );
    revalidatePath("/settings");
    return {};
  } catch (error) {
    return { error: actionErrorMessage(error) };
  }
}

export async function createDormAction(
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  const session = await requireSessionDorm();
  const parsed = createDormFormSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    return { error: th.errors.invalid };
  }
  try {
    await createDormitory(session.userId, parsed.data.name);
    revalidatePath("/");
    redirect("/");
  } catch (error) {
    rethrowRedirect(error);
    return { error: actionErrorMessage(error) };
  }
}

export async function signOutAction(): Promise<void> {
  await signOut({ redirectTo: "/login" });
}
