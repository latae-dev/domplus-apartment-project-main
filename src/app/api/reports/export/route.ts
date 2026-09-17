import { requireApiSession } from "@/lib/authz";
import { getReportSummary, reportToCsv, resolveReportPeriod } from "@/lib/reports";
import { reportQuerySchema } from "@/lib/schemas";

export async function GET(request: Request): Promise<Response> {
  const session = await requireApiSession();
  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }
  const query = reportQuerySchema.parse({
    period: new URL(request.url).searchParams.get("period") ?? undefined,
  });
  const period = resolveReportPeriod(query.period);
  const report = await getReportSummary(session.dormitoryId, period);
  return new Response(reportToCsv(report), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="dormplus-${period}.csv"`,
    },
  });
}
