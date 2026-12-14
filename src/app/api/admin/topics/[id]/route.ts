import { guard } from "@/lib/admin-api";
import { db } from "@/lib/db";
import { fail } from "@/lib/security";
import { topicSchema } from "@/lib/validators";
import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { TRAINING_CONTENT_TAG } from "@/lib/public-training";
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const access = await guard(request, ["SUPER_ADMIN", "ADMIN"]);
  if (access.error) return access.error;
  const parsed = topicSchema.partial().safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("Chuyên đề không hợp lệ");
  const { id } = await params;
  const topic = await db.topic.update({ where: { id }, data: parsed.data });
  await db.auditLog.create({ data: { adminId: access.session!.user.id, action: "UPDATE", entity: "Topic", entityId: id } });
  revalidateTag(TRAINING_CONTENT_TAG);
  return NextResponse.json(topic);
}
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const access = await guard(request, ["SUPER_ADMIN", "ADMIN"]);
  if (access.error) return access.error;
  const { id } = await params;
  await db.topic.update({ where: { id }, data: { deletedAt: new Date(), published: false } });
  await db.auditLog.create({ data: { adminId: access.session!.user.id, action: "DELETE", entity: "Topic", entityId: id } });
  revalidateTag(TRAINING_CONTENT_TAG);
  return NextResponse.json({ ok: true });
}
