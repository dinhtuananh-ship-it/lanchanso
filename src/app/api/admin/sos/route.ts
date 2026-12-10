import { adminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  if (!(await adminSession())) return NextResponse.json({ error: "Không có quyền" }, { status: 401 });
  const chats = await db.sosChat.findMany({
    where: { isPublic: true }, orderBy: { updatedAt: "desc" }, take: 100,
    select: { id: true, category: true, guestName: true, updatedAt: true, adminReadAt: true,
      learner: { select: { name: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1, select: { body: true, sender: true, createdAt: true } },
    },
  });
  return NextResponse.json(chats.map(chat => ({
    id: chat.id, category: chat.category, name: chat.guestName ?? chat.learner?.name ?? "Khách vãng lai",
    updatedAt: chat.updatedAt, lastMessage: chat.messages[0] ?? null,
    unread: !!chat.messages[0] && chat.messages[0].sender === "GUEST" && (!chat.adminReadAt || chat.messages[0].createdAt > chat.adminReadAt),
  })), { headers: { "Cache-Control": "private, no-store" } });
}
