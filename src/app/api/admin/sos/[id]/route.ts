import { adminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { fail, limit, sameOrigin } from "@/lib/security";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { revalidateTag } from "next/cache";
import { SOS_FEED_TAG } from "@/lib/sos-feed";

export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await adminSession())) return fail("Không có quyền", 401);
  const { id } = await context.params;
  const chat = await db.sosChat.findUnique({ where: { id, isPublic: true }, select: {
    id: true, category: true, guestName: true, createdAt: true, learner: { select: { name: true } },
    messages: { orderBy: { createdAt: "asc" }, select: { id: true, sender: true, body: true, createdAt: true } },
  } });
  if (!chat) return fail("Không tìm thấy cuộc trò chuyện", 404);
  await db.sosChat.update({ where: { id }, data: { adminReadAt: new Date() } });
  return NextResponse.json(chat, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return fail("Nguồn yêu cầu không hợp lệ", 403);
  if (!(await adminSession())) return fail("Không có quyền", 401);
  if (!limit(request, "admin-sos", 120, 60 * 60 * 1000)) return fail("Gửi quá nhiều tin nhắn", 429);
  const { id } = await context.params;
  const parsed = z.object({ body: z.string().trim().min(1).max(2000) }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("Tin nhắn không hợp lệ");
  if (!(await db.sosChat.findUnique({ where: { id, isPublic: true }, select: { id: true } }))) return fail("Không tìm thấy cuộc trò chuyện", 404);
  await db.$transaction([
    db.sosMessage.create({ data: { chatId: id, sender: "ADMIN", body: parsed.data.body } }),
    db.sosChat.update({ where: { id }, data: { updatedAt: new Date() } }),
  ]);
  revalidateTag(SOS_FEED_TAG);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return fail("Nguồn yêu cầu không hợp lệ", 403);
  const session = await adminSession();
  if (!session) return fail("Không có quyền", 401);
  const { id } = await context.params;
  const deleted = await db.$transaction(async tx => {
    const result = await tx.sosChat.deleteMany({ where: { id, isPublic: true } });
    if (result.count) await tx.auditLog.create({ data: { adminId: session.user.id, action: "DELETE", entity: "SosChat", entityId: id } });
    return result;
  });
  if (!deleted.count) return fail("Không tìm thấy cuộc trò chuyện", 404);
  revalidateTag(SOS_FEED_TAG);
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
}
