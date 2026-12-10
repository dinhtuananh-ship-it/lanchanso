import { db } from "@/lib/db";
import { ticketSchema } from "@/lib/validators";
import { fail, hashToken, limit, randomToken, sameOrigin } from "@/lib/security";
import { containsSensitive } from "@/lib/sensitive";
import { NextRequest, NextResponse } from "next/server";
import { currentLearner } from "@/lib/learner-auth";
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return fail("Nguồn yêu cầu không hợp lệ", 403);
  const learner = await currentLearner(request);
  if (!learner) return fail("Vui lòng đăng nhập để dùng Phòng khám", 401);
  if (!limit(request, "ticket", 5, 60 * 60 * 1000)) return fail("Bạn đã gửi quá nhiều phiếu. Hãy thử lại sau.", 429);
  if (Number(request.headers.get("content-length") || 0) > 3_000_000) return fail("Yêu cầu quá lớn", 413);
  let raw: unknown;
  let image: File | null = null;
  if (request.headers.get("content-type")?.includes("multipart/form-data")) {
    const form = await request.formData().catch(() => null);
    if (!form) return fail("Dữ liệu biểu mẫu không hợp lệ");
    image = form.get("image") instanceof File ? form.get("image") as File : null;
    raw = { category: form.get("category"), title: form.get("title"), content: form.get("content"), suspectUrl: form.get("suspectUrl") || "", urgency: form.get("urgency") || "LOW" };
  } else raw = await request.json().catch(() => null);
  const parsed = ticketSchema.safeParse(raw);
  if (!parsed.success) return fail("Nội dung phiếu chưa hợp lệ");
  const { category, title, content, suspectUrl, urgency } = parsed.data;
  if (containsSensitive(`${title} ${content} ${suspectUrl}`)) return fail("Vui lòng xóa mật khẩu, OTP hoặc dãy số nhạy cảm trước khi gửi.");
  let imageData: Buffer | null = null;
  let mimeType = "";
  if (image) {
    if (image.size > 2_000_000) return fail("Ảnh phải nhỏ hơn 2 MB");
    imageData = Buffer.from(await image.arrayBuffer());
    const b = imageData;
    if (b.length >= 8 && b.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) mimeType = "image/png";
    else if (b.length >= 3 && b[0] === 255 && b[1] === 216 && b[2] === 255) mimeType = "image/jpeg";
    else if (b.length >= 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") mimeType = "image/webp";
    if (!mimeType || image.type !== mimeType) return fail("Chỉ hỗ trợ ảnh PNG, JPG hoặc WebP hợp lệ");
  }
  const code = `ADT-${randomToken()}`;
  await db.$transaction(async (tx) => {
    const ticket = await tx.anonymousTicket.create({ data: { learnerId: learner.id, accessHash: hashToken(code), category, title, content, suspectUrl, urgency, risk: urgency } });
    if (imageData) await tx.ticketAttachment.create({ data: { ticketId: ticket.id, fileName: "anh-dinh-kem", mimeType, storageKey: randomToken(), data: new Uint8Array(imageData) } });
    await tx.ticketStatusHistory.create({ data: { ticketId: ticket.id, toStatus: "PENDING" } });
    await tx.analyticsEvent.create({ data: { type: "TICKET_CREATED" } });
  });
  return NextResponse.json({ code }, { status: 201 });
}
