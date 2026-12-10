import { adminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { fail } from "@/lib/security";
import { NextResponse } from "next/server";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await adminSession()) return fail("Không có quyền truy cập", 403);
  const { id } = await params;
  const ticket = await db.anonymousTicket.findUnique({ where: { id }, select: { id: true, title: true, category: true, content: true, suspectUrl: true, urgency: true, risk: true, status: true, createdAt: true, updatedAt: true, attachments: { select: { id: true, mimeType: true, createdAt: true } }, messages: { orderBy: { createdAt: "asc" }, include: { admin: { select: { name: true } } } }, history: { orderBy: { createdAt: "asc" } } } });
  return ticket ? NextResponse.json(ticket) : fail("Không tìm thấy phiếu", 404);
}
