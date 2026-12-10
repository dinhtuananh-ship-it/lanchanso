import { currentLearner, learnerCookieOptions } from "@/lib/learner-auth";
import { db } from "@/lib/db";
import { hashToken, sameOrigin, fail } from "@/lib/security";
import { NextRequest, NextResponse } from "next/server";
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return fail("Nguồn yêu cầu không hợp lệ", 403);
  const learner = await currentLearner(request);
  if (learner) await db.learner.update({ where: { id: learner.id }, data: { sessionTokenHash: null } });
  const response = NextResponse.json({ ok: true });
  response.cookies.set("learner_token", "", { ...learnerCookieOptions(), maxAge: 0 });
  response.cookies.set("sos_token", "", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 0 });
  return response;
}
