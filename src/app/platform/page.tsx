import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { listDormitoryPlans } from "@/lib/platform-admin";
import { th } from "@/lib/i18n/th";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { updatePlanAction } from "./actions";

export default async function PlatformAdminPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/platform");
  }
  const dormitories = await listDormitoryPlans(session.user.id);

  return (
    <main className="min-h-screen bg-bg p-5 md:p-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-5 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">{th.platform.title}</h1>
          <Link href="/" className="text-sm text-primary underline">
            {th.errorPage.home}
          </Link>
        </div>
        <div className="grid gap-4">
          {dormitories.map((dormitory) => (
            <SurfaceCard key={dormitory.id} className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-semibold">{dormitory.name}</h2>
                <p className="text-sm text-ink-muted">
                  {dormitory._count.members} {th.platform.members} · {dormitory._count.rooms}{" "}
                  {th.platform.rooms}
                </p>
              </div>
              <form action={updatePlanAction} className="flex items-center gap-2">
                <input type="hidden" name="dormitoryId" value={dormitory.id} />
                <select
                  name="plan"
                  defaultValue={dormitory.plan}
                  className="rounded-md border border-line px-3 py-2 text-sm"
                >
                  <option value="FREE">{th.plan.FREE}</option>
                  <option value="PREMIUM">{th.plan.PREMIUM}</option>
                </select>
                <button className="rounded-md bg-primary px-3 py-2 text-sm text-white" type="submit">
                  {th.platform.savePlan}
                </button>
              </form>
            </SurfaceCard>
          ))}
        </div>
      </div>
    </main>
  );
}
