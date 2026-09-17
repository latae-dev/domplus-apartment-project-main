import Link from "next/link";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  actionHref,
  actionLabel,
}: {
  title: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[26px] leading-8 font-semibold tracking-tight">{title}</h1>
        {description ? (
          <p className="mt-1 max-w-2xl text-sm text-ink-secondary">{description}</p>
        ) : null}
      </div>
      {actionHref && actionLabel ? (
        <Link
          href={actionHref}
          className="inline-flex min-h-10 items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover"
        >
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}

export function PrimaryButton({
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex min-h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex min-h-10 items-center justify-center rounded-md bg-primary-soft px-4 py-2 text-sm font-medium text-primary disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function FormField({
  id,
  label,
  children,
}: {
  id?: string;
  label: string;
  children: React.ReactNode;
}) {
  const className = "block text-sm font-medium";
  const inner = <span className="mt-1.5 block font-normal">{children}</span>;
  if (!id) {
    return (
      <div className={className}>
        {label}
        {inner}
      </div>
    );
  }
  return (
    <label className={className} htmlFor={id}>
      {label}
      {inner}
    </label>
  );
}

export const fieldClassName =
  "mt-1 w-full rounded-md border border-line bg-surface px-3 py-2.5 text-sm outline-none transition focus:border-primary";

export function FormError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }
  return <p className="rounded-md bg-tone-red-soft px-3 py-2 text-sm text-tone-red-solid">{message}</p>;
}

export function FormActions({
  cancelHref,
  submitLabel,
}: {
  cancelHref: string;
  submitLabel: string;
}) {
  return (
    <div className="flex flex-wrap gap-3">
      <PrimaryButton type="submit">{submitLabel}</PrimaryButton>
      <Link
        href={cancelHref}
        className="inline-flex min-h-10 items-center rounded-md bg-tone-gray-soft px-4 py-2 text-sm text-ink-secondary"
      >
        ยกเลิก
      </Link>
    </div>
  );
}
