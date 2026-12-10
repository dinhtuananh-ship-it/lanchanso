import { db } from "@/lib/db";
import { fail, hashToken, sameOrigin } from "@/lib/security";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { currentLearner } from "@/lib/learner-auth";
const schema = z.object({ scenarioId: z.string(), optionId: z.string() });
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return fail("Nguồn yêu cầu không hợp lệ", 403);
  const learner = await currentLearner(request);
  if (!learner) return fail("Vui lòng đăng nhập để luyện tập", 401);
  const token = request.cookies.get("practice_token")?.value;
  if (!token) return fail("Hãy bắt đầu phiên luyện tập", 401);
  const session = await db.practiceSession.findUnique({ where: { tokenHash: hashToken(token) } });
  if (!session) return fail("Phiên luyện tập không hợp lệ", 401);
  if (session.learnerId !== learner.id) return fail("Phiên luyện tập không thuộc tài khoản này", 403);
  if (session.learnerId) {
    const learner = await db.learner.findUnique({ where: { id: session.learnerId }, select: { active: true } });
    if (!learner?.active) return fail("Tài khoản học sinh đã bị khóa", 403);
  }
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("Câu trả lời không hợp lệ");
  const scenario = await db.scenario.findFirst({ where: { id: parsed.data.scenarioId, published: true, deletedAt: null }, include: { options: true } });
  if (parsed.data.optionId === "__timeout__" && scenario) {
    await db.analyticsEvent.create({ data: { type: "ANSWER_TIMEOUT" } });
    const safe = scenario.options.find((option) => option.correct);
    return NextResponse.json({ correct: false, timedOut: true, feedback: "Hết 12 giây phản xạ. Hãy dừng lại và áp dụng S – V – P – R.", correctOption: safe?.label, explanation: scenario.explanation, redFlags: scenario.redFlags, lesson: scenario.lesson });
  }
  const chosen = scenario?.options.find((option) => option.id === parsed.data.optionId);
  if (!scenario || !chosen) return fail("Không tìm thấy phương án", 404);
  const existing = await db.practiceAnswer.findUnique({ where: { sessionId_scenarioId: { sessionId: session.id, scenarioId: scenario.id } } });
  const alreadyCorrect = Boolean(existing?.correct);
  await db.$transaction([
    db.practiceAnswer.upsert({ where: { sessionId_scenarioId: { sessionId: session.id, scenarioId: scenario.id } }, create: { sessionId: session.id, scenarioId: scenario.id, optionId: chosen.id, correct: chosen.correct }, update: existing?.correct ? {} : { optionId: chosen.id, correct: chosen.correct } }),
    db.analyticsEvent.create({ data: { type: chosen.correct ? "ANSWER_CORRECT" : "ANSWER_WRONG" } }),
  ]);
  if (chosen.correct && !alreadyCorrect) {
    await db.analyticsEvent.create({ data: { type: `XP_AWARDED:${scenario.xp}`, entityId: session.id } });
  }
  const correct = scenario.options.find((option) => option.correct);
  if (chosen.correct && !alreadyCorrect) {
    const published = await db.scenario.findMany({ where: { published: true, deletedAt: null, topicId: scenario.topicId }, select: { id: true } });
    const correctAnswers = await db.practiceAnswer.findMany({ where: { sessionId: session.id, correct: true }, select: { scenarioId: true } });
    if (published.length && published.every((item) => correctAnswers.some((answer) => answer.scenarioId === item.id))) {
      const completedTopic = await db.analyticsEvent.findFirst({ where: { type: `TOPIC_COMPLETED:${scenario.topicId}`, entityId: session.id } });
      if (!completedTopic) {
        await db.analyticsEvent.create({ data: { type: `TOPIC_COMPLETED:${scenario.topicId}`, entityId: session.id } });
        await db.practiceSession.update({ where: { id: session.id }, data: { completedAt: new Date() } });
      }
    }
  }
  return NextResponse.json({ correct: chosen.correct, alreadyCorrect, xpAwarded: chosen.correct && !alreadyCorrect ? scenario.xp : 0, feedback: chosen.feedback, consequence: chosen.consequence, correctOption: correct?.label, explanation: scenario.explanation, redFlags: scenario.redFlags, lesson: scenario.lesson });
}
