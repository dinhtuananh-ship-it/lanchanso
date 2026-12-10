import { guard } from "@/lib/admin-api";
import { db } from "@/lib/db";
import { fail } from "@/lib/security";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const access = await guard(request);
  if (access.error) return access.error;
  const { id } = await params;
  const parsed = z.object({ body: z.string().min(10).max(5000), internal: z.boolean().default(false) }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("Nội dung phản hồi không hợp lệ");
  const ticket = await db.anonymousTicket.findUnique({ where: { id } });
  if (!ticket) return fail("Không tìm thấy phiếu", 404);
  await db.$transaction(async (tx) => {
    await tx.ticketMessage.create({ data: { ticketId: id, adminId: access.session!.user.id, body: parsed.data.body, internal: parsed.data.internal } });
    if (!parsed.data.internal) {
      await tx.anonymousTicket.update({ where: { id }, data: { status: "ANSWERED" } });
      await tx.ticketStatusHistory.create({ data: { ticketId: id, fromStatus: ticket.status, toStatus: "ANSWERED" } });
    }
    await tx.auditLog.create({ data: { adminId: access.session!.user.id, action: parsed.data.internal ? "INTERNAL_NOTE" : "REPLY", entity: "AnonymousTicket", entityId: id } });
  });
  return NextResponse.json({ ok: true }, { status: 201 });
}
