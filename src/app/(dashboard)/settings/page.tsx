import { requireSessionDorm } from "@/lib/authz";
import Link from "next/link";
import { canManageDorm } from "@/lib/domain";
import { listDormMembers } from "@/lib/settings";
import { listPendingInvitations } from "@/lib/invitations";
import { prisma } from "@/lib/db";
import { th } from "@/lib/i18n/th";
import { PageHeader } from "@/components/ui/Form";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import {
  CreateDormForm,
  DormNameForm,
  PasswordForm,
  ProfileForm,
  SignOutButton,
  InvitationForm,
  MemberRow,
} from "./settings-forms";

export default async function SettingsPage() {
  const session = await requireSessionDorm();
  const canEditDorm = canManageDorm(session.role);
  const isOwner = session.role === "OWNER";
  const [user, dorm, members, invitations] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: session.userId } }),
    prisma.dormitory.findUniqueOrThrow({ where: { id: session.dormitoryId } }),
    listDormMembers(session.dormitoryId),
    listPendingInvitations(session.dormitoryId),
  ]);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageHeader title={th.settings.title} description={th.pageHint.settings} />
        <SignOutButton />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <ProfileForm displayName={user.displayName} avatarUrl={user.avatarUrl} />
        <PasswordForm />
        <DormNameForm name={dorm.name} canEdit={canEditDorm} />
        <SurfaceCard>
          <h2 className="mb-3 text-[16px] font-semibold">{th.settings.members}</h2>
          <p className="mb-3 text-sm text-ink-secondary">
            {th.settings.planLabel}: {th.plan[dorm.plan]}
          </p>
          <ul className="space-y-2 text-sm">
            {members.map((member) => (
              <MemberRow key={member.userId} member={member} canEdit={isOwner} />
            ))}
          </ul>
          {isOwner ? <InvitationForm /> : null}
          {isOwner ? (
            <Link href="/audit" className="mt-4 inline-block text-sm text-primary underline">
              {th.nav.audit}
            </Link>
          ) : null}
          {invitations.length > 0 ? (
            <div className="mt-4">
              <h3 className="text-sm font-medium">{th.settings.pendingInvitations}</h3>
              <ul className="mt-2 space-y-1 text-[12px] text-ink-muted">
                {invitations.map((invitation) => (
                  <li key={invitation.id}>
                    {invitation.email} · {th.role[invitation.role]}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </SurfaceCard>
        <CreateDormForm />
      </div>
    </>
  );
}
