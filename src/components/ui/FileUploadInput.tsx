"use client";

import { useId, useRef, useState } from "react";
import { th } from "@/lib/i18n/th";

const FILE_ERROR_MESSAGES: Record<string, string> = {
  FILE_TYPE: th.files.typeError,
  FILE_SIZE: th.files.sizeError,
  FILE_SIGNATURE: th.files.signatureError,
};

export function FileUploadInput({
  name,
  defaultValue,
  previewShape = "circle",
}: {
  name: string;
  defaultValue?: string | null;
  previewShape?: "circle" | "wide";
}) {
  const inputId = useId();
  const [url, setUrl] = useState(defaultValue ?? "");
  const [preview, setPreview] = useState(defaultValue ?? "");
  const [status, setStatus] = useState<"idle" | "uploading" | "done" | "error">("idle");
  const [message, setMessage] = useState<string>(th.files.allowedImages);
  const inputRef = useRef<HTMLInputElement>(null);

  async function upload(file: File): Promise<void> {
    setStatus("uploading");
    setMessage(th.files.uploading);
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    const body = new FormData();
    body.set("file", file);
    try {
      const response = await fetch("/api/files", {
        method: "POST",
        body,
        credentials: "same-origin",
      });
      const result = (await response.json().catch(() => ({}))) as {
        url?: string;
        error?: string;
      };
      if (!response.ok || !result.url) {
        throw new Error(result.error ?? "upload failed");
      }
      URL.revokeObjectURL(objectUrl);
      setUrl(result.url);
      setPreview(result.url);
      setStatus("done");
      setMessage(`${th.files.uploaded} — ${th.files.saveHint}`);
    } catch (error) {
      URL.revokeObjectURL(objectUrl);
      setUrl(defaultValue ?? "");
      setPreview(defaultValue ?? "");
      setStatus("error");
      const code = error instanceof Error ? error.message : "";
      setMessage(FILE_ERROR_MESSAGES[code] ?? th.files.uploadError);
    }
  }

  const previewClassName =
    previewShape === "circle"
      ? "size-14 shrink-0 rounded-full object-cover"
      : "h-16 w-24 shrink-0 rounded-md object-cover";
  const placeholderClassName =
    previewShape === "circle"
      ? "size-14 shrink-0 rounded-full bg-tone-gray-soft"
      : "h-16 w-24 shrink-0 rounded-md bg-tone-gray-soft";

  return (
    <div className="flex items-start gap-3">
      {preview ? (
        <img src={preview} alt="" className={previewClassName} />
      ) : (
        <div className={placeholderClassName} aria-hidden />
      )}
      <div className="min-w-0 flex-1 space-y-2">
        <input name={name} type="hidden" value={url} />
        <input
          id={inputId}
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          aria-label={th.files.choose}
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void upload(file);
            event.target.value = "";
          }}
        />
        <button
          type="button"
          className="rounded-md bg-primary-soft px-3 py-2 text-sm text-primary"
          disabled={status === "uploading"}
          onClick={() => inputRef.current?.click()}
        >
          {th.files.upload}
        </button>
        <p
          className={
            status === "error"
              ? "text-[12px] text-tone-red-solid"
              : "text-[12px] text-ink-muted"
          }
        >
          {message}
        </p>
      </div>
    </div>
  );
}
