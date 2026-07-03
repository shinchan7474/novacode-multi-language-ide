import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { files } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ shareId: string }> }
) {
  try {
    const { shareId } = await params;
    const [file] = await db
      .select()
      .from(files)
      .where(eq(files.shareId, shareId));

    if (!file) {
      return NextResponse.json({ error: "Shared file not found" }, { status: 404 });
    }

    return NextResponse.json(file);
  } catch (error) {
    console.error("Error fetching shared file:", error);
    return NextResponse.json({ error: "Failed to fetch shared file" }, { status: 500 });
  }
}
