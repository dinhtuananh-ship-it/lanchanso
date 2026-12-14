import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { currentLearner } from "@/lib/learner-auth";
export async function GET(request: NextRequest) {
  const learner = await currentLearner(request);
  if (!learner) return NextResponse.json({ error: "Vui lòng đăng nhập để luyện tập" }, { status: 401 });
  const [learnerAnswers, topics, sessions] = await Promise.all([
    db.practiceAnswer.groupBy({ by: ["scenarioId"], where: { correct: true, session: { learnerId: learner.id } } }),
    db.topic.findMany({ where: { published: true, deletedAt: null }, select: { id: true, scenarios: { where: { published: true, deletedAt: null }, select: { id: true } } } }),
    db.practiceSession.findMany({ where: { learnerId: learner.id }, select: { id: true } }),
  ]);
  const answered = new Set(learnerAnswers.map((answer) => answer.scenarioId));
  const completed = topics.filter((topic) => topic.scenarios.length > 0 && topic.scenarios.every((scenario) => answered.has(scenario.id)));
  const sessionIds = sessions.map((item) => item.id);
  const xpEvents = sessionIds.length ? await db.analyticsEvent.findMany({ where: { entityId: { in: sessionIds }, type: { startsWith: "XP_AWARDED:" } }, select: { type: true } }) : [];
  const xp = xpEvents.reduce((sum, event) => sum + Number(event.type.split(":")[1] || 0), 0);
  return NextResponse.json({ completedTopicIds: completed.map((topic) => topic.id), answeredScenarioIds: [...answered], xp, maxXp: topics.reduce((sum, topic) => sum + topic.scenarios.length * 20, 0) });
}
