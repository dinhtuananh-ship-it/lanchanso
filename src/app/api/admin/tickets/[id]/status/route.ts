import { guard } from "@/lib/admin-api";
import { db } from "@/lib/db";
import { fail } from "@/lib/security";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
const schema = z.object({ status: z.enum(["PENDING", "IN_PROGRESS", "ANSWERED", "CLOSED"]), risk: z.enum(["LOW", "MEDIUM", "HIGH"]).optional() });
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const access = await guard(request);
  if (access.error) return access.error;
  const { id } = await params;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("Trạng thái không hợp lệ");
  const ticket = await db.anonymousTicket.findUnique({ where: { id } });
  if (!ticket) return fail("Không tìm thấy phiếu", 404);
  await db.$transaction(async (tx) => {
    await tx.anonymousTicket.update({ where: { id }, data: parsed.data });
    if (ticket.status !== parsed.data.status) await tx.ticketStatusHistory.create({ data: { ticketId: id, fromStatus: ticket.status, toStatus: parsed.data.status } });
    await tx.auditLog.create({ data: { adminId: access.session!.user.id, action: "CHANGE_STATUS", entity: "AnonymousTicket", entityId: id } });
  });
  return NextResponse.json({ ok: true });
}
