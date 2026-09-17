import Link from "next/link";
import { th } from "@/lib/i18n/th";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-bg p-5">
      <div className="w-full max-w-md rounded-lg border border-line bg-surface p-8 shadow-card">
        <h1 className="text-[18px] font-semibold">{th.errorPage.notFoundTitle}</h1>
        <p className="mt-2 text-sm text-ink-secondary">{th.errorPage.notFoundBody}</p>
        <Link href="/" className="mt-6 inline-flex rounded-md bg-primary px-4 py-2 text-sm text-white">
          {th.errorPage.home}
        </Link>
      </div>
    </main>
  );
}
