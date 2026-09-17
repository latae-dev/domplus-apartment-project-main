import { DashboardView } from "@/components/dashboard/DashboardView";
import { requireSessionDorm } from "@/lib/authz";
import { getDashboardSummary } from "@/lib/dashboard";
import { Suspense } from "react";
import { Skeleton, SurfaceCard } from "@/components/ui/SurfaceCard";
import type { DashboardSummary } from "@/types/dashboard";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await requireSessionDorm();
  const summary = getDashboardSummary({
    userId: session.userId,
    dormitoryId: session.dormitoryId,
  });

  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardContent summary={summary} now={new Date()} />
    </Suspense>
  );
}

async function DashboardContent({
  summary,
  now,
}: {
  summary: Promise<DashboardSummary>;
  now: Date;
}) {
  return <DashboardView summary={await summary} now={now} />;
}

function DashboardLoading() {
  return (
    <div className="space-y-5" aria-busy="true">
      <SurfaceCard><Skeleton className="h-28" /></SurfaceCard>
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <SurfaceCard key={index}><Skeleton className="h-24" /></SurfaceCard>
        ))}
      </div>
      <SurfaceCard><Skeleton className="h-64" /></SurfaceCard>
    </div>
  );
}
