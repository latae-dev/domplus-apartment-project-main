import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { ForbiddenError, getDashboardSummary } from "@/lib/dashboard";

const querySchema = z.object({
  dormitoryId: z.string().min(1),
});

export async function GET(request: Request): Promise<Response> {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const parsed = querySchema.safeParse({
    dormitoryId: searchParams.get("dormitoryId"),
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid dormitoryId" }, { status: 400 });
  }

  try {
    const summary = await getDashboardSummary({
      userId: session.user.id,
      dormitoryId: parsed.data.dormitoryId,
    });
    return NextResponse.json(summary);
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    throw error;
  }
}
