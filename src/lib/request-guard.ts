import type { NextRequest } from "next/server";

// Shared checks for the site's own API routes (/api/chat, /api/contact).

export function errorResponse(status: number, code: string, message: string, headers?: HeadersInit) {
  return Response.json({ error: { code, message } }, { status, headers });
}

export const tooMany = (retryAfterSec: number) =>
  errorResponse(429, "RATE_LIMITED", "Too many requests. Please try again in a few minutes.", {
    "Retry-After": String(retryAfterSec),
  });

/** True when the request comes from a page on this site (browsers always send Origin on POST). */
export function sameOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

// The client IP as set by the hosting platform. On Vercel, x-vercel-forwarded-for and x-real-ip
// are written by the edge, so a visitor can't pick them. Elsewhere, put a proxy in front that
// overwrites x-real-ip; without one these headers are client-controlled and per-visitor limits can
// be dodged (the per-instance ceilings still apply).
export function visitorKey(req: NextRequest) {
  const ip = req.headers.get("x-vercel-forwarded-for") || req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for");
  return ip?.split(",")[0]?.trim() || "unknown";
}
