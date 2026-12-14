import { getPublishedScenarios } from "@/lib/public-training";
import { NextRequest, NextResponse } from "next/server";
export async function GET(request: NextRequest) {
  const topic = request.nextUrl.searchParams.get("topic");
  const scenarios = await getPublishedScenarios(topic);
  return NextResponse.json(scenarios);
}
