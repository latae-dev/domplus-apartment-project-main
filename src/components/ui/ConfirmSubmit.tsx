"use client";

import { PrimaryButton, SecondaryButton } from "@/components/ui/Form";

export function ConfirmSubmit({
  action,
  label,
  message,
  variant = "secondary",
}: {
  action: (formData: FormData) => void | Promise<void>;
  label: string;
  message: string;
  variant?: "primary" | "secondary" | "danger-text";
}) {
  return (
    <form
      action={action}
      className={variant === "danger-text" ? "inline" : undefined}
      onSubmit={(event) => {
        if (!window.confirm(message)) {
          event.preventDefault();
        }
      }}
    >
      {variant === "danger-text" ? (
        <button type="submit" className="text-tone-red-solid">
          {label}
        </button>
      ) : variant === "primary" ? (
        <PrimaryButton type="submit">{label}</PrimaryButton>
      ) : (
        <SecondaryButton type="submit">{label}</SecondaryButton>
      )}
    </form>
  );
}
