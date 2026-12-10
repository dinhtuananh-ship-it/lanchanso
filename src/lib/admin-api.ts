import { adminSession } from "@/lib/auth";
import { fail, sameOrigin } from "@/lib/security";
import { NextRequest } from "next/server";
export async function guard(request: NextRequest, roles?: string[]) {
  if (!sameOrigin(request)) return { error: fail("Nguồn yêu cầu không hợp lệ", 403) };
  const session = await adminSession(roles);
  if (!session) return { error: fail("Không có quyền truy cập", 403) };
  return { session };
}
