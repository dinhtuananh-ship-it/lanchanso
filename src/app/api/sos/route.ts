import { db } from "@/lib/db";
import { currentLearner } from "@/lib/learner-auth";
import { fail, hashToken, limit, randomToken, sameOrigin } from "@/lib/security";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { containsSensitive } from "@/lib/sensitive";

const categories = ["Lộ mật khẩu / OTP", "Đã chuyển tiền", "Nghi thiết bị nhiễm mã độc", "Bị giả danh", "Bị đe dọa trực tuyến"];
const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge: 60 * 60 * 24 * 30 };
const selectChat = { id: true, category: true, createdAt: true, messages: { orderBy: { createdAt: "asc" as const }, select: { id: true, sender: true, body: true, createdAt: true } } };

export async function GET(request: NextRequest) {
  const learner = await currentLearner(request);
  const token = request.cookies.get("sos_token")?.value;
  const chat = learner
    ? await db.sosChat.findFirst({ where: { learnerId: learner.id }, orderBy: { updatedAt: "desc" }, select: selectChat })
    : token ? await db.sosChat.findUnique({ where: { guestTokenHash: hashToken(token) }, select: selectChat }) : null;
  return NextResponse.json({ chat }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return fail("Nguồn yêu cầu không hợp lệ", 403);
  if (!limit(request, "sos", 30, 60 * 60 * 1000)) return fail("Bạn đã gửi quá nhiều tin nhắn. Hãy thử lại sau.", 429);
  const parsed = z.discriminatedUnion("action", [
    z.object({ action: z.literal("start"), category: z.string() }),
    z.object({ action: z.literal("message"), body: z.string().trim().min(1).max(2000) }),
  ]).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("Nội dung yêu cầu không hợp lệ");
  const learner = await currentLearner(request);

  if (parsed.data.action === "start") {
    if (!categories.includes(parsed.data.category)) return fail("Loại sự cố không hợp lệ");
    const token = randomToken();
    const chat = await db.sosChat.create({ data: { category: parsed.data.category, guestTokenHash: hashToken(token), learnerId: learner?.id } });
    const response = NextResponse.json({ id: chat.id, category: chat.category }, { status: 201 });
    response.cookies.set("sos_token", token, cookieOptions);
    return response;
  }

  if (containsSensitive(parsed.data.body)) return fail("Không gửi mật khẩu, OTP hoặc thông tin nhạy cảm vào chat");
  const token = request.cookies.get("sos_token")?.value;
  const chat = learner
    ? await db.sosChat.findFirst({ where: { learnerId: learner.id }, orderBy: { updatedAt: "desc" } })
    : token ? await db.sosChat.findUnique({ where: { guestTokenHash: hashToken(token) } }) : null;
  if (!chat) return fail("Không tìm thấy cuộc trò chuyện. Hãy bắt đầu lại.", 404);
  await db.$transaction([
    db.sosMessage.create({ data: { chatId: chat.id, sender: "GUEST", body: parsed.data.body } }),
    db.sosChat.update({ where: { id: chat.id }, data: { adminReadAt: null } }),
  ]);
  return NextResponse.json({ ok: true });
}
