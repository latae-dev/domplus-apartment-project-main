import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/authz";
import { isUploadBlob, storeFile } from "@/lib/files";

export async function POST(request: Request): Promise<Response> {
  const session = await requireApiSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const formData = await request.formData();
  const file = formData.get("file");
  if (!isUploadBlob(file)) {
    return NextResponse.json({ error: "Invalid file" }, { status: 400 });
  }
  try {
    const stored = await storeFile(session.dormitoryId, session.userId, file);
    return NextResponse.json(stored, { status: 201 });
  } catch (error) {
    if (
      error instanceof Error &&
      ["FILE_TYPE", "FILE_SIZE", "FILE_SIGNATURE"].includes(error.message)
    ) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }
}
