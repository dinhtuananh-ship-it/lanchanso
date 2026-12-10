import { db } from "@/lib/db";
import { learnerCookieOptions } from "@/lib/learner-auth";
import { fail, limit, randomToken, sameOrigin, hashToken } from "@/lib/security";
import { NextRequest, NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { z } from "zod";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(128),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, { path: ["confirmPassword"], message: "Mật khẩu nhập lại chưa khớp" });

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return fail("Nguồn yêu cầu không hợp lệ", 403);
  if (!limit(request, "learner-register", 5, 60 * 60 * 1000)) return fail("Bạn đã thử đăng ký quá nhiều lần. Hãy thử lại sau.", 429);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Thông tin đăng ký chưa hợp lệ");
  const email = parsed.data.email.toLowerCase();
  if (await db.learner.findUnique({ where: { email }, select: { id: true } })) return fail("Email này đã được đăng ký", 409);
  const token = randomToken();
  const learner = await db.learner.create({ data: { name: parsed.data.name, email, passwordHash: await hash(parsed.data.password, 12), sessionTokenHash: hashToken(token) } });
  const response = NextResponse.json({ id: learner.id, name: learner.name, email: learner.email }, { status: 201 });
  response.cookies.set("learner_token", token, learnerCookieOptions());
  return response;
}
