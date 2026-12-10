import { adminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { fail } from "@/lib/security";
import { NextResponse } from "next/server";
export async function GET(_: Request, { params }: { params: Promise<{ id: string; attachmentId: string }> }) {
  if (!await adminSession()) return fail("Không có quyền truy cập", 403);
  const { id, attachmentId } = await params;
  const attachment = await db.ticketAttachment.findFirst({ where: { id: attachmentId, ticketId: id } });
  if (!attachment) return fail("Không tìm thấy ảnh", 404);
  return new NextResponse(new Uint8Array(attachment.data), { headers: {
    "Content-Type": attachment.mimeType,
    "Content-Disposition": `attachment; filename="evidence.${attachment.mimeType.split("/")[1]}"`,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  } });
}
