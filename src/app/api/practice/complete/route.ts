import { db } from "@/lib/db";
import { fail, hashToken, sameOrigin } from "@/lib/security";
import { NextRequest, NextResponse } from "next/server";
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return fail("Nguồn yêu cầu không hợp lệ", 403);
  const token = request.cookies.get("practice_token")?.value;
  if (!token) return fail("Chưa có phiên luyện tập", 401);
  const session = await db.practiceSession.findUnique({ where: { tokenHash: hashToken(token) } });
  if (!session) return fail("Phiên không hợp lệ", 401);
  await db.practiceSession.update({ where: { id: session.id }, data: { completedAt: new Date() } });
  return NextResponse.json({ ok: true });
}
