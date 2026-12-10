import { adminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { fail } from "@/lib/security";
import { NextResponse } from "next/server";
export async function GET() {
  if (!await adminSession()) return fail("Không có quyền truy cập", 403);
  const [sessions, completed, tickets, pending, answered, topics, scenarios, correct, wrong, daily, learners, activeLearners] = await Promise.all([
    db.practiceSession.count(), db.practiceSession.count({ where: { completedAt: { not: null } } }), db.anonymousTicket.count(),
    db.anonymousTicket.count({ where: { status: "PENDING" } }), db.anonymousTicket.count({ where: { status: "ANSWERED" } }),
    db.topic.count({ where: { deletedAt: null } }), db.scenario.count({ where: { deletedAt: null } }),
    db.analyticsEvent.count({ where: { type: "ANSWER_CORRECT" } }), db.analyticsEvent.count({ where: { type: "ANSWER_WRONG" } }),
    db.analyticsEvent.findMany({ where: { createdAt: { gte: new Date(Date.now() - 30 * 86400000) } }, select: { type: true, createdAt: true } }),
    db.learner.count(), db.learner.count({ where: { active: true } }),
  ]);
  const days = new Map<string, { date: string; practice: number; tickets: number }>();
  for (const event of daily) {
    const date = event.createdAt.toISOString().slice(0, 10);
    const row = days.get(date) ?? { date, practice: 0, tickets: 0 };
    if (event.type.startsWith("ANSWER_")) row.practice++;
    if (event.type === "TICKET_CREATED") row.tickets++;
    days.set(date, row);
  }
  return NextResponse.json({ sessions, completed, tickets, pending, answered, topics, scenarios, learners, activeLearners, correctRate: correct + wrong ? Math.round(correct * 100 / (correct + wrong)) : 0, daily: [...days.values()].sort((a, b) => a.date.localeCompare(b.date)) });
}
