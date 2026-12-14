import { guard } from "@/lib/admin-api";
import { db } from "@/lib/db";
import { fail } from "@/lib/security";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const access = await guard(request, ["SUPER_ADMIN", "ADMIN"]);
  if (access.error) return access.error;
  const parsed = z.object({ active: z.boolean() }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("Trạng thái tài khoản không hợp lệ");
  const { id } = await params;
  const user = await db.learner.update({ where: { id }, data: { active: parsed.data.active, ...(parsed.data.active ? {} : { sessionTokenHash: null }) }, select: { id: true, name: true, email: true, active: true } });
  await db.auditLog.create({ data: { adminId: access.session!.user.id, action: parsed.data.active ? "UNBLOCK_LEARNER" : "BLOCK_LEARNER", entity: "Learner", entityId: id } });
  return NextResponse.json(user);
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const access = await guard(request, ["SUPER_ADMIN", "ADMIN"]);
  if (access.error) return access.error;
  const { id } = await params;
  const deleted = await db.$transaction(async (tx) => {
    const result = await tx.learner.deleteMany({ where: { id, active: false } });
    if (result.count) await tx.auditLog.create({ data: { adminId: access.session!.user.id, action: "DELETE_LEARNER", entity: "Learner", entityId: id } });
    return result;
  });
  if (!deleted.count) return fail("Chỉ có thể xóa tài khoản đã khóa hoặc tài khoản không còn tồn tại.", 409);
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
}
