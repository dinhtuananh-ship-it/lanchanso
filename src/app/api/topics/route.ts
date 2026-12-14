import { getPublishedTopics } from "@/lib/public-training";
import { NextResponse } from "next/server";
export async function GET() {
  const topics = await getPublishedTopics();
  return NextResponse.json(topics);
}
