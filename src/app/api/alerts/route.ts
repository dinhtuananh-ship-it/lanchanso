import { db } from "@/lib/db";
import { NextResponse } from "next/server";
export async function GET() { return NextResponse.json(await db.alert.findMany({ where: { published: true }, orderBy: { createdAt: "desc" }, take: 20 })); }
