import { getPublishedScenario } from "@/lib/public-training";
import { fail } from "@/lib/security";
import { NextResponse } from "next/server";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const scenario = await getPublishedScenario(id);
  return scenario ? NextResponse.json(scenario) : fail("Không tìm thấy tình huống", 404);
}
