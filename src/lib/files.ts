import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/db";
import { appendAudit } from "@/lib/audit";

const UPLOAD_ROOT = join(process.cwd(), "storage", "uploads");
const IMAGE_MAX_BYTES = 5 * 1024 * 1024;
const DOCUMENT_MAX_BYTES = 10 * 1024 * 1024;

const MIME_EXTENSIONS = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
} as const;

type AllowedMime = keyof typeof MIME_EXTENSIONS;

function hasSignature(mimeType: AllowedMime, bytes: Uint8Array): boolean {
  if (mimeType === "image/png") {
    return [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every(
      (value, index) => bytes[index] === value,
    );
  }
  if (mimeType === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mimeType === "image/webp") {
    return (
      new TextDecoder().decode(bytes.slice(0, 4)) === "RIFF" &&
      new TextDecoder().decode(bytes.slice(8, 12)) === "WEBP"
    );
  }
  return new TextDecoder().decode(bytes.slice(0, 5)) === "%PDF-";
}

function normalizeClaimedType(type: string): string {
  if (type === "image/jpg") {
    return "image/jpeg";
  }
  return type;
}

function sniffMime(bytes: Uint8Array): AllowedMime | null {
  const mimes = Object.keys(MIME_EXTENSIONS) as AllowedMime[];
  return mimes.find((mime) => hasSignature(mime, bytes)) ?? null;
}

export function resolveMimeType(claimedType: string, bytes: Uint8Array): AllowedMime {
  const claimed = normalizeClaimedType(claimedType);
  const sniffed = sniffMime(bytes);
  if (claimed in MIME_EXTENSIONS) {
    if (sniffed !== claimed) {
      throw new Error("FILE_SIGNATURE");
    }
    return claimed as AllowedMime;
  }
  if ((!claimed || claimed === "application/octet-stream") && sniffed) {
    return sniffed;
  }
  throw new Error("FILE_TYPE");
}

export function validateFile(
  input: { name: string; type: string; size: number },
  bytes: Uint8Array,
): { mimeType: AllowedMime; extension: string; originalName: string } {
  const mimeType = resolveMimeType(input.type, bytes);
  const limit = mimeType === "application/pdf" ? DOCUMENT_MAX_BYTES : IMAGE_MAX_BYTES;
  if (input.size <= 0 || input.size > limit || bytes.byteLength !== input.size) {
    throw new Error("FILE_SIZE");
  }
  const originalName = basename(input.name).slice(0, 180) || `upload${extname(input.name)}`;
  return { mimeType, extension: MIME_EXTENSIONS[mimeType], originalName };
}

type UploadBlob = {
  name?: string;
  type?: string;
  size: number;
  arrayBuffer: () => Promise<ArrayBuffer>;
};

export function isUploadBlob(value: unknown): value is UploadBlob {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as UploadBlob).arrayBuffer === "function" &&
    typeof (value as UploadBlob).size === "number"
  );
}

export async function storeFile(
  dormitoryId: string,
  uploaderId: string,
  file: UploadBlob,
): Promise<{ id: string; url: string }> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const validated = validateFile(
    { name: file.name || "upload", type: file.type ?? "", size: file.size },
    bytes,
  );
  const storageKey = `${randomUUID()}${validated.extension}`;
  await mkdir(UPLOAD_ROOT, { recursive: true });
  const path = join(UPLOAD_ROOT, storageKey);
  await writeFile(path, bytes, { flag: "wx" });
  try {
    const asset = await prisma.$transaction(async (tx) => {
      const created = await tx.fileAsset.create({
        data: {
          dormitoryId,
          uploaderId,
          originalName: validated.originalName,
          mimeType: validated.mimeType,
          size: file.size,
          storageKey,
        },
      });
      await appendAudit(
        {
          actorId: uploaderId,
          dormitoryId,
          action: "FILE_UPLOADED",
          entityType: "FileAsset",
          entityId: created.id,
          metadata: { mimeType: created.mimeType, size: created.size },
        },
        tx,
      );
      return created;
    });
    return { id: asset.id, url: `/api/files/${asset.id}` };
  } catch (error) {
    await unlink(path).catch(() => undefined);
    throw error;
  }
}

export async function readStoredFile(dormitoryId: string, id: string) {
  const asset = await prisma.fileAsset.findFirst({ where: { id, dormitoryId } });
  if (!asset) {
    throw new Error("NOT_FOUND");
  }
  const bytes = await readFile(join(process.cwd(), "storage", "uploads", asset.storageKey));
  return { asset, bytes };
}

export async function assertFileUrlAccess(
  dormitoryId: string,
  url?: string | null,
): Promise<void> {
  if (!url?.startsWith("/api/files/")) {
    return;
  }
  const id = url.slice("/api/files/".length);
  const asset = await prisma.fileAsset.findFirst({
    where: { id, dormitoryId },
    select: { id: true },
  });
  if (!asset) {
    throw new Error("FORBIDDEN_FILE");
  }
}

export async function cleanupUnreferencedFiles(
  olderThan = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
): Promise<number> {
  const [avatars, covers, candidates] = await Promise.all([
    prisma.user.findMany({
      where: { avatarUrl: { startsWith: "/api/files/" } },
      select: { avatarUrl: true },
    }),
    prisma.room.findMany({
      where: { coverImageUrl: { startsWith: "/api/files/" } },
      select: { coverImageUrl: true },
    }),
    prisma.fileAsset.findMany({ where: { createdAt: { lt: olderThan } } }),
  ]);
  const used = new Set(
    [...avatars.map((item) => item.avatarUrl), ...covers.map((item) => item.coverImageUrl)]
      .filter((url): url is string => Boolean(url))
      .map((url) => url.slice("/api/files/".length)),
  );
  const unused = candidates.filter((asset) => !used.has(asset.id));
  if (unused.length === 0) {
    return 0;
  }
  await prisma.fileAsset.deleteMany({ where: { id: { in: unused.map((item) => item.id) } } });
  await Promise.all(
    unused.map((asset) =>
      unlink(join(process.cwd(), "storage", "uploads", asset.storageKey)).catch(() => undefined),
    ),
  );
  return unused.length;
}
