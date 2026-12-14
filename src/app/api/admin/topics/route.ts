import { guard } from "@/lib/admin-api";
import { adminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { fail } from "@/lib/security";
import { topicSchema } from "@/lib/validators";
import { NextRequest, NextResponse } from "next/server";
import { slugify } from "@/lib/slugify";
import { revalidateTag } from "next/cache";
import { TRAINING_CONTENT_TAG } from "@/lib/public-training";
export async function GET() {
  if (!await adminSession(["SUPER_ADMIN", "ADMIN"])) return fail("Không có quyền truy cập", 403);
  return NextResponse.json(await db.topic.findMany({ where: { deletedAt: null }, include: { _count: { select: { scenarios: true } } }, orderBy: { sortOrder: "asc" } }));
}
export async function POST(request: NextRequest) {
  const access = await guard(request, ["SUPER_ADMIN", "ADMIN"]);
  if (access.error) return access.error;
  const parsed = topicSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("Chuyên đề không hợp lệ");
  const baseSlug = slugify(parsed.data.title);
  let slug = baseSlug;
  let suffix = 2;
  while (await db.topic.findUnique({ where: { slug }, select: { id: true } })) slug = `${baseSlug}-${suffix++}`;
  const maxOrder = await db.topic.aggregate({ where: { deletedAt: null }, _max: { sortOrder: true } });
  const sortOrder = (maxOrder._max.sortOrder ?? 0) + 1;
  const topic = await db.topic.create({ data: { ...parsed.data, slug, sortOrder } });
  await db.auditLog.create({ data: { adminId: access.session!.user.id, action: "CREATE", entity: "Topic", entityId: topic.id } });
  revalidateTag(TRAINING_CONTENT_TAG);
  return NextResponse.json(topic, { status: 201 });
}
