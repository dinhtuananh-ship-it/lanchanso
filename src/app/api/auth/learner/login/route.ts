import { db } from "@/lib/db";
import { learnerCookieOptions } from "@/lib/learner-auth";
import { fail, hashToken, limit, randomToken, sameOrigin } from "@/lib/security";
import { compare } from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({ email: z.string().trim().email().max(254), password: z.string().min(1).max(128) });
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return fail("Nguồn yêu cầu không hợp lệ", 403);
  if (!limit(request, "learner-login", 10, 15 * 60 * 1000)) return fail("Bạn đã thử đăng nhập quá nhiều lần. Hãy thử lại sau.", 429);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("Email hoặc mật khẩu không đúng", 401);
  const learner = await db.learner.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (!learner || !learner.active || !(await compare(parsed.data.password, learner.passwordHash))) return fail("Email hoặc mật khẩu không đúng, hoặc tài khoản đã bị khóa", 401);
  const token = randomToken();
  await db.learner.update({ where: { id: learner.id }, data: { sessionTokenHash: hashToken(token) } });
  const response = NextResponse.json({ id: learner.id, name: learner.name, email: learner.email });
  response.cookies.set("learner_token", token, learnerCookieOptions());
  return response;
}
