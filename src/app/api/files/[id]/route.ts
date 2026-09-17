import { requireApiSession } from "@/lib/authz";
import { readStoredFile } from "@/lib/files";
import { entityIdSchema } from "@/lib/schemas";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const session = await requireApiSession();
  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }
  const parsed = entityIdSchema.safeParse((await params).id);
  if (!parsed.success) {
    return new Response("Not found", { status: 404 });
  }
  try {
    const { asset, bytes } = await readStoredFile(session.dormitoryId, parsed.data);
    return new Response(bytes, {
      headers: {
        "Content-Type": asset.mimeType,
        "Content-Length": String(asset.size),
        "Cache-Control": "private, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return new Response("Not found", { status: 404 });
    }
    throw error;
  }
}
