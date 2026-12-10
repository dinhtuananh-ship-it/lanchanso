import { db } from "@/lib/db";
import { NextResponse } from "next/server";
export async function GET() {
  const topics = await db.topic.findMany({ where: { published: true, deletedAt: null }, orderBy: { sortOrder: "asc" }, include: { _count: { select: { scenarios: { where: { published: true, deletedAt: null } } } } } });
  return NextResponse.json(topics);
}
