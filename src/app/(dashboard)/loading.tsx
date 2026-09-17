import { Skeleton, SurfaceCard } from "@/components/ui/SurfaceCard";

export default function DashboardLoading() {
  return (
    <div className="space-y-5">
      <Skeleton className="h-[140px] w-full rounded-lg" />
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-[125px] rounded-lg" />
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <SurfaceCard>
          <Skeleton className="h-56 w-full" />
        </SurfaceCard>
        <SurfaceCard>
          <Skeleton className="h-56 w-full" />
        </SurfaceCard>
      </div>
    </div>
  );
}
