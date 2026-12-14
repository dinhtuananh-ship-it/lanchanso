import { guard } from "@/lib/admin-api";
import { adminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { fail } from "@/lib/security";
import { scenarioSchema } from "@/lib/validators";
import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { TRAINING_CONTENT_TAG } from "@/lib/public-training";
export async function GET() {
  if (!await adminSession(["SUPER_ADMIN", "ADMIN"])) return fail("Không có quyền truy cập", 403);
  return NextResponse.json(await db.scenario.findMany({ where: { deletedAt: null }, include: { topic: { select: { title: true } }, options: { orderBy: { sortOrder: "asc" } } }, orderBy: [{ topic: { sortOrder: "asc" } }, { createdAt: "asc" }] }));
}
export async function POST(request: NextRequest) {
  const access = await guard(request, ["SUPER_ADMIN", "ADMIN"]);
  if (access.error) return access.error;
  const parsed = scenarioSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || "Tình huống không hợp lệ");
  const { options, ...data } = parsed.data;
  const { title, context, platform, senderName, explanation, redFlags, lesson, ...questionData } = data;
  const scenario = await db.$transaction(async (tx) => {
    const created = await tx.scenario.create({ data: { ...questionData, title, context, platform, senderName, explanation, redFlags, lesson, options: { create: options.map((o, i) => ({ ...o, sortOrder: i })) } } });
    await tx.auditLog.create({ data: { adminId: access.session!.user.id, action: "CREATE", entity: "Scenario", entityId: created.id } });
    return created;
  });
  revalidateTag(TRAINING_CONTENT_TAG);
  return NextResponse.json(scenario, { status: 201 });
}
