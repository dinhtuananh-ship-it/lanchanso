import { currentLearner } from "@/lib/learner-auth";
import { NextRequest, NextResponse } from "next/server";
export async function GET(request: NextRequest) {
  const learner = await currentLearner(request);
  return NextResponse.json(learner ? { id: learner.id, name: learner.name, email: learner.email } : { user: null }, { headers: { "Cache-Control": "no-store, max-age=0" } });
}
