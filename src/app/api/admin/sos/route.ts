import { adminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { fail, sameOrigin } from "@/lib/security";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { revalidateTag } from "next/cache";
import { SOS_FEED_TAG } from "@/lib/sos-feed";

const PAGE_SIZE = 20;

export async function GET(request: NextRequest) {
  if (!(await adminSession())) return fail("Không có quyền", 401);

  if (request.nextUrl.searchParams.get("summary") === "1") {
    const rows = await db.$queryRaw<{ unread: number }[]>`
      SELECT COUNT(*)::int AS unread
      FROM "SosChat" AS chat
      JOIN LATERAL (
        SELECT "sender", "createdAt"
        FROM "SosMessage"
        WHERE "chatId" = chat."id"
        ORDER BY "createdAt" DESC
        LIMIT 1
      ) AS latest ON TRUE
      WHERE chat."isPublic" = true
        AND latest."sender" = 'GUEST'
        AND (chat."adminReadAt" IS NULL OR latest."createdAt" > chat."adminReadAt")
    `;
    return NextResponse.json({ unread: rows[0]?.unread ?? 0 }, { headers: { "Cache-Control": "private, no-store" } });
  }

  const requestedPage = Number(request.nextUrl.searchParams.get("page"));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, 10000) : 1;
  const where = { isPublic: true };
  const [chats, total] = await Promise.all([
    db.sosChat.findMany({
      where, orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE,
      select: { id: true, category: true, guestName: true, updatedAt: true, adminReadAt: true,
        learner: { select: { name: true } },
        messages: { orderBy: { createdAt: "desc" }, take: 1, select: { body: true, sender: true, createdAt: true } },
      },
    }),
    db.sosChat.count({ where }),
  ]);

  const items = chats.map(chat => ({
    id: chat.id, category: chat.category, name: chat.guestName ?? chat.learner?.name ?? "Khách vãng lai",
    updatedAt: chat.updatedAt, lastMessage: chat.messages[0] ?? null,
    unread: !!chat.messages[0] && chat.messages[0].sender === "GUEST" && (!chat.adminReadAt || chat.messages[0].createdAt > chat.adminReadAt),
  }));
  return NextResponse.json({ items, total, page, pageSize: PAGE_SIZE }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function DELETE(request: NextRequest) {
  if (!sameOrigin(request)) return fail("Nguồn yêu cầu không hợp lệ", 403);
  const session = await adminSession();
  if (!session) return fail("Không có quyền", 401);
  const parsed = z.object({ ids: z.array(z.string().min(1).max(100)).min(1).max(100) }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("Danh sách cuộc trò chuyện không hợp lệ");
  const ids = [...new Set(parsed.data.ids)];
  const deleted = await db.$transaction(async tx => {
    const chats = await tx.sosChat.findMany({ where: { id: { in: ids }, isPublic: true }, select: { id: true } });
    if (chats.length === 0) return 0;
    const result = await tx.sosChat.deleteMany({ where: { id: { in: chats.map(chat => chat.id) }, isPublic: true } });
    if (result.count) await tx.auditLog.createMany({ data: chats.map(chat => ({ adminId: session.user.id, action: "DELETE", entity: "SosChat", entityId: chat.id })) });
    return result.count;
  });
  if (deleted) revalidateTag(SOS_FEED_TAG);
  return NextResponse.json({ deleted }, { headers: { "Cache-Control": "private, no-store" } });
}
