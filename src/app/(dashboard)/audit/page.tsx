import Link from "next/link";
import { requireSessionDorm } from "@/lib/authz";
import { listAuditLogs } from "@/lib/audit";
import { auditQuerySchema } from "@/lib/schemas";
import { formatThaiDateLong } from "@/lib/format";
import { th } from "@/lib/i18n/th";
import { PageHeader } from "@/components/ui/Form";
import { EmptyState, SurfaceCard } from "@/components/ui/SurfaceCard";

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{ action?: string; page?: string }>;
}) {
  const session = await requireSessionDorm();
  if (session.role !== "OWNER") {
    throw new Error("FORBIDDEN_ROLE");
  }
  const query = auditQuerySchema.parse(await searchParams);
  const result = await listAuditLogs(session.dormitoryId, query);
  const lastPage = Math.max(1, Math.ceil(result.total / result.pageSize));

  return (
    <>
      <PageHeader title={th.nav.audit} description={th.pageHint.audit} />
      <SurfaceCard>
        <form method="get" className="filter-bar">
          <input
            name="action"
            defaultValue={query.action}
            maxLength={80}
            placeholder={th.audit.action}
            className="rounded-md border border-line px-3 py-2 text-sm"
          />
          <button className="rounded-md bg-primary-soft px-3 py-2 text-sm text-primary">
            {th.filter}
          </button>
        </form>
        {result.items.length === 0 ? (
          <EmptyState message={th.audit.empty} />
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table min-w-[680px]">
              <thead className="text-ink-muted">
                <tr>
                  <th className="py-2">{th.audit.time}</th>
                  <th>{th.audit.action}</th>
                  <th>{th.audit.actor}</th>
                  <th>{th.audit.entity}</th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((item) => (
                  <tr key={item.id} className="border-t border-line">
                    <td className="py-3">{formatThaiDateLong(item.createdAt)}</td>
                    <td>{item.action}</td>
                    <td>{item.actor?.displayName ?? th.audit.system}</td>
                    <td>
                      {item.entityType}
                      {item.entityId ? ` · ${item.entityId}` : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <nav className="mt-4 flex justify-between text-sm">
          {query.page > 1 ? (
            <Link href={`/audit?page=${query.page - 1}`} className="text-primary">
              {th.audit.previous}
            </Link>
          ) : (
            <span />
          )}
          {query.page < lastPage ? (
            <Link href={`/audit?page=${query.page + 1}`} className="text-primary">
              {th.audit.next}
            </Link>
          ) : null}
        </nav>
      </SurfaceCard>
    </>
  );
}
