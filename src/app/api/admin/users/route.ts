import { adminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { fail } from "@/lib/security";
import { NextResponse } from "next/server";
export async function GET() {
  if (!await adminSession(["SUPER_ADMIN", "ADMIN"])) return fail("Không có quyền truy cập", 403);
  const users = await db.learner.findMany({ orderBy: { createdAt: "desc" }, select: { id: true, name: true, email: true, active: true, createdAt: true, _count: { select: { sessions: true } } } });
  const result = await Promise.all(users.map(async (user) => {
    const [answers, correct, sessions] = await Promise.all([
      db.practiceAnswer.count({ where: { session: { learnerId: user.id } } }),
      db.practiceAnswer.count({ where: { session: { learnerId: user.id }, correct: true } }),
      db.practiceSession.findMany({ where: { learnerId: user.id }, select: { id: true } }),
    ]);
    const xp = sessions.length ? await db.analyticsEvent.findMany({ where: { entityId: { in: sessions.map((session) => session.id) }, type: { startsWith: "XP_AWARDED:" } }, select: { type: true } }) : [];
    return { ...user, answers, correct, accuracy: answers ? Math.round(correct * 100 / answers) : 0, xp: xp.reduce((sum, event) => sum + Number(event.type.split(":")[1] || 0), 0) };
  }));
  return NextResponse.json(result);
}
