import { db } from "@/lib/db";
import { currentLearner } from "@/lib/learner-auth";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const learner = await currentLearner(request);
  if (!learner) return NextResponse.json({ error: "Vui lòng đăng nhập" }, { status: 401 });

  const tickets = await db.anonymousTicket.findMany({
    where: { learnerId: learner.id },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true, title: true, category: true, content: true, status: true, createdAt: true,
      messages: {
        where: { internal: false, adminId: { not: null } },
        orderBy: { createdAt: "asc" },
        select: { id: true, body: true, createdAt: true },
      },
    },
  });
  return NextResponse.json(tickets, { headers: { "Cache-Control": "private, no-store" } });
}
