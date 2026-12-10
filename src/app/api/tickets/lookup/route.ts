import { db } from "@/lib/db";
import { fail, hashToken, limit, sameOrigin } from "@/lib/security";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { currentLearner } from "@/lib/learner-auth";
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return fail("Nguồn yêu cầu không hợp lệ", 403);
  if (!(await currentLearner(request))) return fail("Vui lòng đăng nhập để dùng Phòng khám", 401);
  if (!limit(request, "lookup", 10, 60 * 60 * 1000)) return fail("Đã vượt giới hạn tra cứu. Hãy thử lại sau.", 429);
  const parsed = z.object({ code: z.string().min(20).max(100) }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("Mã tra cứu không hợp lệ");
  const ticket = await db.anonymousTicket.findUnique({ where: { accessHash: hashToken(parsed.data.code.trim()) }, select: { title: true, category: true, content: true, status: true, risk: true, createdAt: true, updatedAt: true, messages: { where: { internal: false }, select: { body: true, createdAt: true, adminId: true }, orderBy: { createdAt: "asc" } } } });
  return ticket ? NextResponse.json(ticket) : fail("Không tìm thấy phiếu", 404);
}
