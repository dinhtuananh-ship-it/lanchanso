import { guard } from "@/lib/admin-api";
import { db } from "@/lib/db";
import { fail } from "@/lib/security";
import { scenarioSchema } from "@/lib/validators";
import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { TRAINING_CONTENT_TAG } from "@/lib/public-training";
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const access = await guard(request, ["SUPER_ADMIN", "ADMIN"]);
  if (access.error) return access.error;
  const parsed = scenarioSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || "Tình huống không hợp lệ");
  const { id } = await params;
  const { options, ...data } = parsed.data;
  const priorAnswers = await db.practiceAnswer.count({ where: { scenarioId: id } });
  if (priorAnswers) return fail("Tình huống đã có lượt làm. Hãy tạo tình huống mới để thay đổi đáp án.", 409);
  await db.$transaction(async (tx) => {
    const { title, context, platform, senderName, explanation, redFlags, lesson, ...questionData } = data;
    await tx.scenario.update({ where: { id }, data: { ...questionData, title, context, platform, senderName, explanation, redFlags, lesson, options: { deleteMany: {}, create: options.map((o, i) => ({ ...o, sortOrder: i })) } } });
    await tx.auditLog.create({ data: { adminId: access.session!.user.id, action: "UPDATE", entity: "Scenario", entityId: id } });
  });
  revalidateTag(TRAINING_CONTENT_TAG);
  return NextResponse.json({ ok: true });
}
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const access = await guard(request, ["SUPER_ADMIN", "ADMIN"]);
  if (access.error) return access.error;
  const { id } = await params;
  await db.scenario.update({ where: { id }, data: { deletedAt: new Date(), published: false } });
  await db.auditLog.create({ data: { adminId: access.session!.user.id, action: "DELETE", entity: "Scenario", entityId: id } });
  revalidateTag(TRAINING_CONTENT_TAG);
  return NextResponse.json({ ok: true });
}
