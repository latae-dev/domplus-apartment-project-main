import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { getInvitationPreview } from "@/lib/invitations";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { th } from "@/lib/i18n/th";
import { InvitationAcceptForm } from "./invitation-form";

export default async function InvitationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const token = (await params).token;
  if (!/^[A-Za-z0-9_-]{32,256}$/.test(token)) {
    return <InvitationError />;
  }
  const invitation = await getInvitationPreview(token);
  if (!invitation || invitation.acceptedAt || invitation.expiresAt <= new Date()) {
    return <InvitationError />;
  }
  const [session, existingUser] = await Promise.all([
    auth(),
    prisma.user.findUnique({
      where: { email: invitation.email },
      select: { id: true },
    }),
  ]);
  const signedInAsInvitee =
    Boolean(existingUser) && session?.user?.id === existingUser?.id;

  return (
    <main className="flex min-h-screen items-center justify-center bg-bg p-5">
      <SurfaceCard className="w-full max-w-md">
        <p className="text-sm text-primary">{th.brand}</p>
        <h1 className="mt-2 text-xl font-semibold">{th.invitation.title}</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          {invitation.email} · {invitation.dormitory.name} · {th.role[invitation.role]}
        </p>
        {existingUser && !signedInAsInvitee ? (
          <Link
            href={`/login?callbackUrl=${encodeURIComponent(`/invite/${token}`)}`}
            className="mt-5 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-white"
          >
            {th.invitation.signIn}
          </Link>
        ) : (
          <InvitationAcceptForm token={token} createAccount={!existingUser} />
        )}
      </SurfaceCard>
    </main>
  );
}

function InvitationError() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-bg p-5">
      <SurfaceCard className="w-full max-w-md">
        <h1 className="text-xl font-semibold">{th.invitation.title}</h1>
        <p className="mt-2 text-sm text-tone-red-solid">{th.errors.invitationInvalid}</p>
      </SurfaceCard>
    </main>
  );
}
