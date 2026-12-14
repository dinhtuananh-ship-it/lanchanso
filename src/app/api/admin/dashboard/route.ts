import { adminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { fail } from "@/lib/security";
import { NextResponse } from "next/server";
export async function GET() {
  if (!await adminSession()) return fail("Không có quyền truy cập", 403);
  const since = new Date(Date.now() - 30 * 86400000);
  const [sessions, completed, ticketCounts, topics, scenarios, answerCounts, daily, learnerCounts] = await Promise.all([
    db.practiceSession.count(), db.practiceSession.count({ where: { completedAt: { not: null } } }),
    db.anonymousTicket.groupBy({ by: ["status"], _count: { _all: true } }),
    db.topic.count({ where: { deletedAt: null } }), db.scenario.count({ where: { deletedAt: null } }),
    db.analyticsEvent.groupBy({ by: ["type"], where: { type: { in: ["ANSWER_CORRECT", "ANSWER_WRONG"] } }, _count: { _all: true } }),
    db.$queryRaw<{ date: string; practice: number; tickets: number }[]>`
      SELECT to_char(date_trunc('day', "createdAt"), 'YYYY-MM-DD') AS date,
        COUNT(*) FILTER (WHERE left("type", 7) = 'ANSWER_')::int AS practice,
        COUNT(*) FILTER (WHERE "type" = 'TICKET_CREATED')::int AS tickets
      FROM "AnalyticsEvent"
      WHERE "createdAt" >= ${since}
        AND (left("type", 7) = 'ANSWER_' OR "type" = 'TICKET_CREATED')
      GROUP BY date_trunc('day', "createdAt")
      ORDER BY date_trunc('day', "createdAt")
    `,
    db.learner.groupBy({ by: ["active"], _count: { _all: true } }),
  ]);
  const tickets = ticketCounts.reduce((sum, row) => sum + row._count._all, 0);
  const pending = ticketCounts.find(row => row.status === "PENDING")?._count._all ?? 0;
  const answered = ticketCounts.find(row => row.status === "ANSWERED")?._count._all ?? 0;
  const correct = answerCounts.find(row => row.type === "ANSWER_CORRECT")?._count._all ?? 0;
  const wrong = answerCounts.find(row => row.type === "ANSWER_WRONG")?._count._all ?? 0;
  const learners = learnerCounts.reduce((sum, row) => sum + row._count._all, 0);
  const activeLearners = learnerCounts.find(row => row.active)?._count._all ?? 0;
  return NextResponse.json({ sessions, completed, tickets, pending, answered, topics, scenarios, learners, activeLearners, correctRate: correct + wrong ? Math.round(correct * 100 / (correct + wrong)) : 0, daily });
}
