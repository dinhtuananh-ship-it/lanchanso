import { db } from "@/lib/db";
import { currentLearner } from "@/lib/learner-auth";
import { containsSensitive } from "@/lib/sensitive";
import { fail, hashToken, limit, randomToken, sameOrigin } from "@/lib/security";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createHash, randomInt } from "node:crypto";
import { revalidateTag } from "next/cache";
import { getPublicSosChats, SOS_FEED_TAG } from "@/lib/sos-feed";

const categories = ["Lộ mật khẩu / OTP", "Đã chuyển tiền", "Nghi thiết bị nhiễm mã độc", "Bị giả danh", "Bị đe dọa trực tuyến"];
const schema = z.object({ category: z.string(), body: z.string().trim().min(5).max(2000) });

export async function GET(request: NextRequest) {
  const [learner, chats] = await Promise.all([currentLearner(request), getPublicSosChats()]);
  const guestToken = learner ? null : request.cookies.get("sos_guest_token")?.value;
  const guestTokenHash = guestToken ? hashToken(guestToken) : null;
  const etag = `"${createHash("sha256")
    .update(JSON.stringify(chats.map(chat => [chat.id, chat.updatedAt, chat.messages.at(-1)?.id])))
    .update(learner?.id ?? guestTokenHash ?? "guest")
    .digest("hex")}"`;
  const headers = { "Cache-Control": "private, no-store", ETag: etag };
  if (request.headers.get("if-none-match") === etag) return new NextResponse(null, { status: 304, headers });
  return NextResponse.json(chats.map(chat => ({
    id: chat.id, category: chat.category, author: chat.guestName ?? chat.learner?.name ?? "Khách vãng lai",
    createdAt: chat.createdAt, messages: chat.messages,
    isOwn: learner ? chat.learnerId === learner.id : !!guestTokenHash && chat.guestTokenHash === guestTokenHash,
  })), { headers });
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return fail("Nguồn yêu cầu không hợp lệ", 403);
  if (!limit(request, "sos-question", 5, 60 * 60 * 1000)) return fail("Bạn đã gửi quá nhiều câu hỏi. Hãy thử lại sau.", 429);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !categories.includes(parsed.data.category)) return fail("Câu hỏi không hợp lệ");
  if (containsSensitive(parsed.data.body)) return fail("Không gửi mật khẩu, OTP hoặc thông tin nhạy cảm vào khu hỏi đáp");
  const learner = await currentLearner(request);
  const token = learner ? randomToken() : request.cookies.get("sos_guest_token")?.value || randomToken();
  const author = learner?.name ?? `Khách ${randomInt(1000, 10000)}`;
  const chat = await db.sosChat.create({ data: {
    category: parsed.data.category, guestTokenHash: hashToken(token), guestName: author,
    learnerId: learner?.id, isPublic: true,
    messages: { create: { sender: "GUEST", body: parsed.data.body } },
  } });
  revalidateTag(SOS_FEED_TAG);
  const response = NextResponse.json({ id: chat.id }, { status: 201 });
  if (!learner) response.cookies.set("sos_guest_token", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return response;
}
