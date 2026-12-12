import type { NextRequest } from "next/server";
import { budgets, projectTypes, site } from "@/data/site";
import { createRateLimiter, readLimitedBody } from "@/lib/chat-guard";
import { contactConfigured } from "@/lib/contact-config";
import { buildEmail, validateBrief } from "@/lib/contact-guard";
import { errorResponse, sameOrigin, tooMany, visitorKey } from "@/lib/request-guard";

// POST /api/contact: emails a project brief to the team through Resend (resend.com).
// Request:  { type, budget, message, name, email, company }   (company is a honeypot; leave empty)
// Success:  200 { ok: true }
// Errors:   JSON { error: { code, message } } with 400, 403, 413, 415, 422, 429, 502 or 503.
//           503 CONTACT_UNAVAILABLE means sending isn't set up; the form then opens the email app.
//
// Environment (see .env.example):
//   RESEND_API_KEY      API key from resend.com
//   CONTACT_FROM_EMAIL  sender on a domain verified in Resend, e.g. "IzipCore <brief@izipcore.com>"
//   CONTACT_TO_EMAIL    inbox that receives briefs (defaults to the site email)

export const runtime = "nodejs";

const MAX_BODY_BYTES = 16_000;
const perVisitor = createRateLimiter({ limit: 5, windowMs: 60 * 60_000 });
const perInstance = createRateLimiter({ limit: 100, windowMs: 60 * 60_000 });

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return errorResponse(403, "FORBIDDEN", "Requests must come from this website.");
  if (!req.headers.get("content-type")?.includes("application/json")) {
    return errorResponse(415, "UNSUPPORTED_MEDIA_TYPE", "Send JSON.");
  }
  const visitor = perVisitor.check(visitorKey(req));
  if (!visitor.ok) return tooMany(visitor.retryAfterSec);

  if (Number(req.headers.get("content-length")) > MAX_BODY_BYTES) {
    return errorResponse(413, "PAYLOAD_TOO_LARGE", "The brief is too long.");
  }
  const raw = await readLimitedBody(req.body, MAX_BODY_BYTES);
  if (!raw.ok) return errorResponse(413, "PAYLOAD_TOO_LARGE", "The brief is too long.");
  let body: unknown;
  try {
    body = JSON.parse(raw.text);
  } catch {
    return errorResponse(400, "BAD_JSON", "The request body is not valid JSON.");
  }
  const parsed = validateBrief(body, { projectTypes, budgets });
  if (!parsed.ok) {
    return Response.json({ error: { code: parsed.code, message: parsed.message, details: { fields: parsed.fields } } }, { status: 422 });
  }
  // Bots that fill the hidden field get the same answer as people, so they can't tell.
  if (parsed.spam) return Response.json({ ok: true });

  if (!contactConfigured()) {
    return errorResponse(503, "CONTACT_UNAVAILABLE", "Sending from the site isn't set up yet.");
  }
  const instance = perInstance.check("all");
  if (!instance.ok) return tooMany(instance.retryAfterSec);

  const mail = buildEmail(parsed.brief, {
    to: process.env.CONTACT_TO_EMAIL || site.email,
    from: process.env.CONTACT_FROM_EMAIL!,
  });

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify(mail),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      // Log the status only: the response may echo the visitor's details.
      console.error(`[contact] Resend returned ${res.status}`);
      return errorResponse(502, "SEND_FAILED", "We couldn't send your brief. Please try again or email us.");
    }
  } catch (error) {
    console.error("[contact] send failed", error instanceof Error ? error.name : "unknown");
    return errorResponse(502, "SEND_FAILED", "We couldn't send your brief. Please try again or email us.");
  }
  return Response.json({ ok: true });
}
