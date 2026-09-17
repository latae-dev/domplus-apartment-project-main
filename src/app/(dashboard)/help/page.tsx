import Link from "next/link";
import { th } from "@/lib/i18n/th";
import { PageHeader } from "@/components/ui/Form";
import { SurfaceCard } from "@/components/ui/SurfaceCard";

const topics = [
  { id: "dashboard", href: "/", text: th.help.dashboard },
  { id: "crud", href: "/rooms", text: th.help.crud },
  { id: "reports", href: "/reports", text: th.help.reports },
  { id: "messages", href: "/?inbox=messages", text: th.help.messages },
  { id: "notifications", href: "/", text: th.help.notifications },
  { id: "settings", href: "/settings", text: th.help.settings },
] as const;

export default function HelpPage() {
  return (
    <>
      <PageHeader title={th.help.title} description={th.pageHint.help} />
      <SurfaceCard className="max-w-2xl space-y-4">
        <p className="text-sm text-ink-secondary">{th.help.intro}</p>
        <ul className="space-y-3 text-sm">
          {topics.map((item) => (
            <li key={item.id}>
              <Link href={item.href} className="text-primary">
                {item.text}
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-sm text-ink-secondary">{th.help.switchDorm}</p>
        <p className="text-sm text-ink-secondary">{th.help.roles}</p>
        <p className="text-sm text-ink-muted">{th.help.realtime}</p>
      </SurfaceCard>
    </>
  );
}
