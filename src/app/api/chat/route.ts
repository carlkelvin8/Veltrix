import Anthropic from "@anthropic-ai/sdk";
import type { NextRequest } from "next/server";
import { createRateLimiter, validateChatRequest } from "@/lib/chat-guard";
import { chatSystemPrompt } from "@/lib/chat-prompt";

// POST /api/chat
// Request:  { messages: [{ role: "user" | "assistant", content: string }, ...] }  (alternating, last from the user)
// Success:  200, text/plain, the reply streamed as it is written
// Errors:   JSON { error: { code, message } } with 400, 403, 413, 415, 422, 429, 502 or 503

export const runtime = "nodejs";

const MODEL = process.env.CHAT_MODEL || "claude-opus-5-5";
const MAX_BODY_BYTES = 32_000;

// Per visitor, and a ceiling for the whole server instance to cap spend if someone rotates IPs.
const perVisitor = createRateLimiter({ limit: 12, windowMs: 10 * 60_000 });
const perInstance = createRateLimiter({ limit: 300, windowMs: 60 * 60_000 });

let client: Anthropic | null = null;

function errorResponse(status: number, code: string, message: string, headers?: HeadersInit) {
  return Response.json({ error: { code, message } }, { status, headers });
}

function sameOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

function visitorKey(req: NextRequest) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: NextRequest) {
  // Only this site's own pages may use the endpoint (it spends money per call).
  if (!sameOrigin(req)) return errorResponse(403, "FORBIDDEN", "Requests must come from this website.");
  if (!req.headers.get("content-type")?.includes("application/json")) {
    return errorResponse(415, "UNSUPPORTED_MEDIA_TYPE", "Send JSON.");
  }

  for (const limiter of [perVisitor.check(visitorKey(req)), perInstance.check("all")]) {
    if (!limiter.ok) {
      return errorResponse(429, "RATE_LIMITED", "Too many messages. Please try again in a few minutes.", {
        "Retry-After": String(limiter.retryAfterSec),
      });
    }
  }

  const text = await req.text();
  if (text.length > MAX_BODY_BYTES) return errorResponse(413, "PAYLOAD_TOO_LARGE", "The conversation is too long.");
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return errorResponse(400, "BAD_JSON", "The request body is not valid JSON.");
  }
  const parsed = validateChatRequest(body);
  if (!parsed.ok) return errorResponse(422, parsed.code, parsed.message);

  if (!process.env.ANTHROPIC_API_KEY) {
    return errorResponse(503, "CHAT_UNAVAILABLE", "The chat assistant isn't set up yet.");
  }
  client ??= new Anthropic();

  const stream = client.beta.messages.stream({
    model: MODEL,
    max_tokens: 2048, // replies are a few sentences; this also caps cost per message
    output_config: { effort: "low" },
    // If the model declines a request for safety reasons, the API retries it on a suitable fallback model.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: chatSystemPrompt,
    messages: parsed.messages,
  });

  const encoder = new TextEncoder();
  const output = new ReadableStream<Uint8Array>({
    async start(controller) {
      let wrote = false;
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            wrote = true;
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        // Nothing written means a refusal (after any fallback) or an empty reply.
        if (!wrote) controller.enqueue(encoder.encode("Sorry, I can't help with that one. You can reach the team through the contact form."));
        controller.close();
      } catch (error) {
        // Details go to the server log only; the visitor sees a generic message.
        if (error instanceof Anthropic.RateLimitError) console.error("[chat] rate limited by the API");
        else if (error instanceof Anthropic.AuthenticationError) console.error("[chat] invalid ANTHROPIC_API_KEY");
        else if (error instanceof Anthropic.APIError) console.error(`[chat] API error ${error.status}`);
        else console.error("[chat] stream failed", error instanceof Error ? error.message : error);
        controller.error(new Error("CHAT_STREAM_FAILED"));
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(output, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}
