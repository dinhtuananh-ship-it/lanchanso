import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export const hashToken = (value: string) => createHash("sha256").update(value).digest("hex");
export const randomToken = () => randomBytes(24).toString("base64url");

export function sameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  return !origin || origin === request.nextUrl.origin;
}

const buckets = new Map<string, { count: number; reset: number }>();
export function limit(request: NextRequest, name: string, max: number, windowMs: number) {
  const now = Date.now();
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const key = `${name}:${ip}`;
  const old = buckets.get(key);
  if (!old || old.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  if (old.count >= max) return false;
  old.count++;
  if (buckets.size > 10000) for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
  return true;
}

export function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function redactSensitive(text: string) {
  return text
    .replace(/\b(?:\d[ -]?){6}\b/g, "[dãy số đã ẩn]")
    .replace(/(mật khẩu|password|otp)\s*[:=]\s*\S+/gi, "$1: [đã ẩn]");
}

