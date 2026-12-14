import { adminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { fail } from "@/lib/security";
import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";

const PAGE_SIZE = 20;
const XP_PREFIX = "XP_AWARDED:";

export async function GET(request: NextRequest) {
  if (!await adminSession(["SUPER_ADMIN", "ADMIN"])) return fail("Không có quyền truy cập", 403);

  const requestedPage = Number(request.nextUrl.searchParams.get("page"));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, 10000) : 1;
  const search = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 80);
  const where: Prisma.LearnerWhereInput = search
    ? { OR: [{ name: { contains: search, mode: "insensitive" } }, { email: { contains: search, mode: "insensitive" } }] }
    : {};

  const [users, total] = await Promise.all([
    db.learner.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: { id: true, name: true, email: true, active: true, createdAt: true },
    }),
    db.learner.count({ where }),
  ]);

  if (users.length === 0) {
    return NextResponse.json({ items: [], total, page, pageSize: PAGE_SIZE }, { headers: { "Cache-Control": "private, no-store" } });
  }

  const stats = new Map(users.map((user) => [user.id, { sessions: 0, answers: 0, correct: 0, xp: 0 }]));
  const sessions = await db.practiceSession.findMany({
    where: { learnerId: { in: users.map((user) => user.id) } },
    select: { id: true, learnerId: true },
  });
  const ownerBySession = new Map(sessions.map((session) => [session.id, session.learnerId]));
  for (const session of sessions) {
    if (session.learnerId) stats.get(session.learnerId)!.sessions++;
  }

  if (sessions.length > 0) {
    const sessionIds = sessions.map((session) => session.id);
    const [answerCounts, xpEvents] = await Promise.all([
      db.practiceAnswer.groupBy({
        by: ["sessionId", "correct"],
        where: { sessionId: { in: sessionIds } },
        _count: { _all: true },
      }),
      db.analyticsEvent.findMany({
        where: { entityId: { in: sessionIds }, type: { startsWith: XP_PREFIX } },
        select: { entityId: true, type: true },
      }),
    ]);

    for (const count of answerCounts) {
      const owner = ownerBySession.get(count.sessionId);
      if (!owner) continue;
      const row = stats.get(owner)!;
      row.answers += count._count._all;
      if (count.correct) row.correct += count._count._all;
    }
    for (const event of xpEvents) {
      const owner = event.entityId ? ownerBySession.get(event.entityId) : null;
      if (!owner) continue;
      const value = Number(event.type.slice(XP_PREFIX.length));
      if (Number.isFinite(value)) stats.get(owner)!.xp += value;
    }
  }

  const items = users.map((user) => {
    const summary = stats.get(user.id)!;
    return { ...user, ...summary, accuracy: summary.answers ? Math.round(summary.correct * 100 / summary.answers) : 0 };
  });
  return NextResponse.json({ items, total, page, pageSize: PAGE_SIZE }, { headers: { "Cache-Control": "private, no-store" } });
}
