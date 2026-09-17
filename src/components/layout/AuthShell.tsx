import { Home } from "lucide-react";
import { th } from "@/lib/i18n/th";

export function AuthShell({
  children,
  eyebrow,
}: {
  children: React.ReactNode;
  eyebrow?: string;
}) {
  return (
    <main className="grid min-h-screen bg-bg lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden overflow-hidden bg-linear-to-br from-sidebar-from to-sidebar-to px-12 py-16 text-sidebar-text lg:flex lg:flex-col lg:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-md bg-white/12">
              <Home className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xl font-semibold">{th.brand}</p>
              <p className="text-sm text-sidebar-muted">{th.tagline}</p>
            </div>
          </div>
          <h1 className="mt-16 max-w-md text-4xl leading-tight font-semibold">{th.loginWelcome}</h1>
          <ul className="mt-8 space-y-3 text-sm text-sidebar-muted">
            <li>{th.loginBenefit1}</li>
            <li>{th.loginBenefit2}</li>
            <li>{th.loginBenefit3}</li>
          </ul>
        </div>
        <p className="text-sm text-sidebar-muted">{eyebrow ?? th.handwrittenTagline}</p>
      </section>
      <section className="flex items-center justify-center p-5 sm:p-8">
        <div className="w-full max-w-md">{children}</div>
      </section>
    </main>
  );
}
