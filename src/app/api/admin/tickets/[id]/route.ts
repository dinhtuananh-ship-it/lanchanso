import { adminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { fail, sameOrigin } from "@/lib/security";
import { NextRequest, NextResponse } from "next/server";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await adminSession()) return fail("Không có quyền truy cập", 403);
  const { id } = await params;
  const ticket = await db.anonymousTicket.findUnique({ where: { id }, select: { id: true, title: true, category: true, content: true, suspectUrl: true, urgency: true, risk: true, status: true, createdAt: true, updatedAt: true, attachments: { select: { id: true, mimeType: true, createdAt: true } }, messages: { orderBy: { createdAt: "asc" }, include: { admin: { select: { name: true } } } }, history: { orderBy: { createdAt: "asc" } } } });
  return ticket ? NextResponse.json(ticket) : fail("Không tìm thấy phiếu", 404);
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return fail("Nguồn yêu cầu không hợp lệ", 403);
  const session = await adminSession();
  if (!session) return fail("Không có quyền truy cập", 403);
  const { id } = await params;
  const deleted = await db.$transaction(async tx => {
    const result = await tx.anonymousTicket.deleteMany({ where: { id } });
    if (result.count) await tx.auditLog.create({ data: { adminId: session.user.id, action: "DELETE", entity: "AnonymousTicket", entityId: id } });
    return result.count;
  });
  if (!deleted) return fail("Không tìm thấy phiếu", 404);
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
}
