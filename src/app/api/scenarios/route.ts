import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
export async function GET(request: NextRequest) {
  const topic = request.nextUrl.searchParams.get("topic");
  const scenarios = await db.scenario.findMany({ where: { published: true, deletedAt: null, topic: { published: true, deletedAt: null, ...(topic ? { slug: topic } : {}) } }, select: { id: true, slug: true, title: true, platform: true, topicId: true, xp: true }, orderBy: [{ topic: { sortOrder: "asc" } }, { createdAt: "asc" }] });
  return NextResponse.json(scenarios);
}
