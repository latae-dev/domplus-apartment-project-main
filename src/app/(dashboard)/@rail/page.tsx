import { DashboardRail } from "@/components/dashboard/DashboardView";
import { requireSessionDorm } from "@/lib/authz";
import { getDashboardSummary } from "@/lib/dashboard";

export default async function DashboardRailSlot() {
  const session = await requireSessionDorm();
  const summary = await getDashboardSummary({
    userId: session.userId,
    dormitoryId: session.dormitoryId,
  });
  return <DashboardRail summary={summary} now={new Date()} />;
}
