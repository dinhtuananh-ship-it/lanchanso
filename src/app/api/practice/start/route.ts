import { db } from "@/lib/db";
import { hashToken, randomToken, sameOrigin, fail } from "@/lib/security";
import { NextRequest, NextResponse } from "next/server";
import { currentLearner } from "@/lib/learner-auth";
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return fail("Nguồn yêu cầu không hợp lệ", 403);
  const old = request.cookies.get("practice_token")?.value;
  const learner = await currentLearner(request);
  if (!learner) return fail("Vui lòng đăng nhập để luyện tập", 401);
  if (old) {
    const existing = await db.practiceSession.findUnique({ where: { tokenHash: hashToken(old) } });
    if (existing) {
      if (learner && existing.learnerId !== learner.id) await db.practiceSession.update({ where: { id: existing.id }, data: { learnerId: learner.id } });
      return NextResponse.json({ ok: true });
    }
  }
  const token = randomToken();
  await db.practiceSession.create({ data: { tokenHash: hashToken(token), learnerId: learner?.id } });
  const response = NextResponse.json({ ok: true });
  response.cookies.set("practice_token", token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 90 });
  return response;
}
