"use client";

import Link from "next/link";
import { th } from "@/lib/i18n/th";

export function ErrorPanel({
  title,
  message,
  onRetry,
}: {
  title: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-bg p-5">
      <div className="w-full max-w-md rounded-lg border border-line bg-surface p-8 shadow-card">
        <h1 className="text-[18px] font-semibold">{title}</h1>
        <p className="mt-2 text-sm text-ink-secondary">{message}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          {onRetry ? (
            <button
              type="button"
              className="rounded-md bg-primary px-4 py-2 text-sm text-white"
              onClick={onRetry}
            >
              {th.retry}
            </button>
          ) : null}
          <Link href="/" className="rounded-md bg-primary-soft px-4 py-2 text-sm text-primary">
            {th.errorPage.home}
          </Link>
        </div>
      </div>
    </main>
  );
}
