"use client";

import { useActionState } from "react";
import type { UserRole } from "@/generated/prisma";
import { fieldClassName, FormError, FormField, PrimaryButton } from "@/components/ui/Form";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { FileUploadInput } from "@/components/ui/FileUploadInput";
import { th } from "@/lib/i18n/th";
import {
  changePasswordAction,
  createInvitationAction,
  createDormAction,
  removeMemberAction,
  signOutAction,
  updateDormNameAction,
  updateMemberRoleAction,
  updateProfileAction,
} from "./actions";

export function ProfileForm({ displayName, avatarUrl }: { displayName: string; avatarUrl: string | null }) {
  const [state, formAction] = useActionState(updateProfileAction, undefined);
  return (
    <SurfaceCard className="space-y-4">
      <h2 className="text-[16px] font-semibold">{th.settings.profile}</h2>
      <FormError message={state?.error} />
      <form action={formAction} className="space-y-4">
        <FormField id="displayName" label={th.settings.displayName}>
          <input id="displayName" name="displayName" required defaultValue={displayName} className={fieldClassName} />
        </FormField>
        <FormField label={th.settings.avatarUrl}>
          <FileUploadInput name="avatarUrl" defaultValue={avatarUrl} />
        </FormField>
        <PrimaryButton type="submit">{th.save}</PrimaryButton>
      </form>
    </SurfaceCard>
  );
}

export function PasswordForm() {
  const [state, formAction] = useActionState(changePasswordAction, undefined);
  return (
    <SurfaceCard className="space-y-4">
      <h2 className="text-[16px] font-semibold">{th.settings.password}</h2>
      <FormError message={state?.error} />
      <form action={formAction} className="space-y-4">
        <FormField id="currentPassword" label={th.settings.currentPassword}>
          <input id="currentPassword" name="currentPassword" type="password" required className={fieldClassName} />
        </FormField>
        <FormField id="newPassword" label={th.settings.newPassword}>
          <input id="newPassword" name="newPassword" type="password" minLength={8} required className={fieldClassName} />
        </FormField>
        <PrimaryButton type="submit">{th.save}</PrimaryButton>
      </form>
    </SurfaceCard>
  );
}

export function DormNameForm({ name, canEdit }: { name: string; canEdit: boolean }) {
  const [state, formAction] = useActionState(updateDormNameAction, undefined);
  return (
    <SurfaceCard className="space-y-4">
      <h2 className="text-[16px] font-semibold">{th.settings.dorm}</h2>
      <FormError message={state?.error} />
      {canEdit ? (
        <form action={formAction} className="space-y-4">
          <FormField id="name" label={th.settings.dormName}>
            <input id="name" name="name" required defaultValue={name} className={fieldClassName} />
          </FormField>
          <PrimaryButton type="submit">{th.save}</PrimaryButton>
        </form>
      ) : (
        <p className="text-sm text-ink-secondary">
          {th.settings.dormName}: {name}
          <span className="mt-1 block text-[12px] text-ink-muted">{th.settings.ownerOnly}</span>
        </p>
      )}
    </SurfaceCard>
  );
}

export function InvitationForm() {
  const [state, formAction] = useActionState(createInvitationAction, undefined);
  return (
    <form action={formAction} className="mt-4 space-y-3">
      <FormError message={state?.error} />
      {state?.invitationUrl ? (
        <p className="rounded-md bg-primary-soft p-3 text-sm text-primary">
          {th.settings.invitationLink}:{" "}
          <a className="font-medium underline" href={state.invitationUrl}>
            {state.invitationUrl}
          </a>
        </p>
      ) : null}
      <p className="text-[12px] text-ink-muted">{th.settings.memberHint}</p>
      <FormField id="memberEmail" label={th.settings.memberEmail}>
        <input id="memberEmail" name="email" type="email" required className={fieldClassName} />
      </FormField>
      <FormField id="memberRole" label={th.settings.memberRole}>
        <select id="memberRole" name="role" defaultValue="STAFF" className={fieldClassName}>
          {(["OWNER", "MANAGER", "STAFF"] as const).map((role) => (
            <option key={role} value={role}>
              {th.role[role]}
            </option>
          ))}
        </select>
      </FormField>
      <PrimaryButton type="submit">{th.settings.createInvitation}</PrimaryButton>
    </form>
  );
}

export function MemberRow({
  member,
  canEdit,
}: {
  member: { userId: string; role: UserRole; user: { displayName: string; email: string } };
  canEdit: boolean;
}) {
  const [roleState, roleAction] = useActionState(
    updateMemberRoleAction.bind(null, member.userId),
    undefined,
  );
  const [removeState, removeAction] = useActionState(
    removeMemberAction.bind(null, member.userId),
    undefined,
  );
  return (
    <li className="rounded-md border border-line p-3">
      <p className="font-medium">{member.user.displayName}</p>
      <p className="text-[12px] text-ink-muted">{member.user.email}</p>
      {canEdit ? (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <form action={roleAction} className="flex gap-2">
            <select name="role" defaultValue={member.role} className={fieldClassName}>
              {(["OWNER", "MANAGER", "STAFF"] as const).map((role) => (
                <option key={role} value={role}>
                  {th.role[role]}
                </option>
              ))}
            </select>
            <PrimaryButton type="submit">{th.save}</PrimaryButton>
          </form>
          <form action={removeAction}>
            <button
              type="submit"
              className="rounded-md bg-tone-red-soft px-3 py-2 text-sm text-tone-red-solid"
            >
              {th.settings.removeMember}
            </button>
          </form>
          <FormError message={roleState?.error ?? removeState?.error} />
        </div>
      ) : (
        <p className="mt-1 text-sm">{th.role[member.role]}</p>
      )}
    </li>
  );
}

export function CreateDormForm() {
  const [state, formAction] = useActionState(createDormAction, undefined);
  return (
    <SurfaceCard className="space-y-4">
      <h2 className="text-[16px] font-semibold">{th.settings.createDorm}</h2>
      <p className="text-sm text-ink-secondary">{th.settings.createDormHint}</p>
      <FormError message={state?.error} />
      <form action={formAction} className="space-y-4">
        <FormField id="newDormName" label={th.settings.dormName}>
          <input id="newDormName" name="name" required className={fieldClassName} />
        </FormField>
        <PrimaryButton type="submit">{th.settings.createDorm}</PrimaryButton>
      </form>
    </SurfaceCard>
  );
}

export function SignOutButton() {
  return (
    <form action={signOutAction}>
      <button type="submit" className="rounded-md bg-tone-red-soft px-4 py-2 text-sm text-tone-red-solid">
        {th.settings.signOut}
      </button>
    </form>
  );
}
