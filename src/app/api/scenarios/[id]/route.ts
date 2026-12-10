import { db } from "@/lib/db";
import { fail } from "@/lib/security";
import { NextResponse } from "next/server";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const scenario = await db.scenario.findFirst({ where: { OR: [{ id }, { slug: id }], published: true, deletedAt: null, topic: { published: true, deletedAt: null } }, select: { id: true, slug: true, title: true, platform: true, senderName: true, context: true, question: true, xp: true, redFlags: true, topic: { select: { slug: true, title: true } }, options: { select: { id: true, label: true, text: true, correct: true }, orderBy: { sortOrder: "asc" } } } });
  return scenario ? NextResponse.json(scenario) : fail("Không tìm thấy tình huống", 404);
}
