import { adminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { fail } from "@/lib/security";
import { NextRequest, NextResponse } from "next/server";
export async function GET(request: NextRequest) {
  if (!await adminSession()) return fail("Không có quyền truy cập", 403);
  const status = request.nextUrl.searchParams.get("status");
  const page = Math.max(1, Number(request.nextUrl.searchParams.get("page")) || 1);
  const where = status && ["PENDING", "IN_PROGRESS", "ANSWERED", "CLOSED"].includes(status) ? { status: status as "PENDING" | "IN_PROGRESS" | "ANSWERED" | "CLOSED" } : {};
  const [items, total] = await Promise.all([db.anonymousTicket.findMany({ where, select: { id: true, title: true, category: true, urgency: true, risk: true, status: true, createdAt: true, updatedAt: true }, orderBy: { createdAt: "desc" }, skip: (page - 1) * 20, take: 20 }), db.anonymousTicket.count({ where })]);
  return NextResponse.json({ items, total, page });
}
