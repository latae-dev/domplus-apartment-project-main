"use client";

import Link from "next/link";
import { Home, X } from "lucide-react";
import { useSyncExternalStore } from "react";
import { th } from "@/lib/i18n/th";

const STORAGE_KEY = "dormplus:promo-dismissed";
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): boolean {
  return window.localStorage.getItem(STORAGE_KEY) === "1";
}

export function PromoCard() {
  const hidden = useSyncExternalStore(subscribe, getSnapshot, () => false);

  if (hidden) {
    return null;
  }

  return (
    <section className="group relative overflow-hidden rounded-lg border border-line bg-linear-to-b from-promo-from to-white p-5 shadow-card">
      <button
        type="button"
        className="absolute top-3 right-3 hidden size-7 items-center justify-center rounded-full text-ink-muted group-hover:flex"
        aria-label={th.promo.dismiss}
        onClick={() => {
          window.localStorage.setItem(STORAGE_KEY, "1");
          emit();
        }}
      >
        <X className="size-4" />
      </button>
      <Home className="size-6 text-primary" aria-hidden="true" />
      <h2 className="mt-3 text-[20px] leading-7 font-semibold">
        {th.promo.titleLine1}
        <br />
        {th.promo.titleLine2}
      </h2>
      <span className="mt-2 inline-flex rounded-full bg-primary-soft px-2 py-1 text-[12px] text-primary">
        {th.promo.pill}
      </span>
      <Link
        href="/help"
        className="mt-4 inline-flex rounded-md bg-primary px-4 py-2 text-sm text-white hover:bg-primary-hover"
      >
        {th.promo.cta} ›
      </Link>
      <img
        src="/images/promo-building.svg"
        alt=""
        className="pointer-events-none absolute right-0 bottom-0 h-28 w-24 object-contain"
      />
    </section>
  );
}
