import { db } from "@/lib/db";
import { hashToken } from "@/lib/security";
import { NextRequest } from "next/server";

export async function currentLearner(request: NextRequest) {
  const token = request.cookies.get("learner_token")?.value;
  if (!token) return null;
  const learner = await db.learner.findUnique({ where: { sessionTokenHash: hashToken(token) }, select: { id: true, name: true, email: true, active: true } });
  return learner?.active ? learner : null;
}

export function learnerCookieOptions() {
  return { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 };
}
