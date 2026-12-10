import { db } from "@/lib/db";
import { hashToken } from "@/lib/security";
import { NextRequest, NextResponse } from "next/server";
import { currentLearner } from "@/lib/learner-auth";
export async function GET(request: NextRequest) {
  const token = request.cookies.get("practice_token")?.value;
  const learner = await currentLearner(request);
  if (!learner) return NextResponse.json({ error: "Vui lòng đăng nhập để luyện tập" }, { status: 401 });
  const session = token ? await db.practiceSession.findUnique({ where: { tokenHash: hashToken(token), learnerId: learner.id }, include: { answers: { where: { correct: true }, select: { scenarioId: true } } } }) : null;
  const learnerAnswers = learner ? await db.practiceAnswer.findMany({ where: { correct: true, session: { learnerId: learner.id } }, select: { scenarioId: true } }) : [];
  const topics = await db.topic.findMany({ where: { published: true, deletedAt: null }, include: { scenarios: { where: { published: true, deletedAt: null }, select: { id: true } } } });
  const answered = new Set([...(session?.answers.map((answer) => answer.scenarioId) ?? []), ...learnerAnswers.map((answer) => answer.scenarioId)]);
  const completed = topics.filter((topic) => topic.scenarios.length > 0 && topic.scenarios.every((scenario) => answered.has(scenario.id)));
  const sessionIds = learner ? (await db.practiceSession.findMany({ where: { learnerId: learner.id }, select: { id: true } })).map((item) => item.id) : session ? [session.id] : [];
  const xpEvents = sessionIds.length ? await db.analyticsEvent.findMany({ where: { entityId: { in: sessionIds }, type: { startsWith: "XP_AWARDED:" } }, select: { type: true } }) : [];
  const xp = xpEvents.reduce((sum, event) => sum + Number(event.type.split(":")[1] || 0), 0);
  return NextResponse.json({ completedTopicIds: completed.map((topic) => topic.id), answeredScenarioIds: [...answered], xp, maxXp: topics.reduce((sum, topic) => sum + topic.scenarios.length * 20, 0) });
}
