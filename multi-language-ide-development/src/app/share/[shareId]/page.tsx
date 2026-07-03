import { db } from "@/db";
import { files } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import ShareView from "./ShareView";

interface PageProps {
  params: Promise<{ shareId: string }>;
}

export default async function SharePage({ params }: PageProps) {
  const { shareId } = await params;

  const [file] = await db
    .select()
    .from(files)
    .where(eq(files.shareId, shareId));

  if (!file) {
    notFound();
  }

  return <ShareView file={file} />;
}
