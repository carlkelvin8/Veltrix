// Input validation and rate limiting for POST /api/chat. Pure and dependency-free so it can be
// unit tested with plain Node (tests/chat.test.mjs).

export type ChatRole = "user" | "assistant";
export type ChatMessage = { role: ChatRole; content: string };

export const LIMITS = {
  /** Messages per request, i.e. how much history the widget may send back. */
  messages: 16,
  /** One visitor message. */
  userChars: 800,
  /** One earlier reply from the bot, echoed back as history. */
  assistantChars: 2400,
  /** The whole conversation. */
  totalChars: 12000,
} as const;

export type ValidationResult =
  | { ok: true; messages: ChatMessage[] }
  | { ok: false; code: "VALIDATION_ERROR"; message: string };

const fail = (message: string): ValidationResult => ({ ok: false, code: "VALIDATION_ERROR", message });

/**
 * Checks the request body at the trust boundary. Only `role` and `content` are copied, so nothing
 * else a client sends (a system prompt, model, max_tokens...) can reach the model.
 */
export function validateChatRequest(body: unknown): ValidationResult {
  if (typeof body !== "object" || body === null) return fail("Body must be a JSON object.");
  const raw = (body as { messages?: unknown }).messages;
  if (!Array.isArray(raw) || raw.length === 0) return fail("messages must be a non-empty array.");
  if (raw.length > LIMITS.messages) return fail(`At most ${LIMITS.messages} messages are allowed.`);

  const messages: ChatMessage[] = [];
  let total = 0;
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i] as { role?: unknown; content?: unknown } | null;
    if (typeof item !== "object" || item === null) return fail(`Message ${i + 1} is not an object.`);
    const expected: ChatRole = i % 2 === 0 ? "user" : "assistant";
    if (item.role !== expected) return fail(`Message ${i + 1} must have role "${expected}".`);
    if (typeof item.content !== "string") return fail(`Message ${i + 1} content must be text.`);
    const content = item.content.trim();
    if (!content) return fail(`Message ${i + 1} is empty.`);
    const max = expected === "user" ? LIMITS.userChars : LIMITS.assistantChars;
    if (content.length > max) return fail(`Message ${i + 1} is longer than ${max} characters.`);
    total += content.length;
    messages.push({ role: expected, content });
  }
  if (messages[messages.length - 1].role !== "user") return fail("The last message must be from the user.");
  if (total > LIMITS.totalChars) return fail("The conversation is too long.");
  return { ok: true, messages };
}

/**
 * Fixed-window limiter kept in memory. It is per server instance: on serverless or with several
 * instances each one counts separately, so pair it with the provider's spend limit (or move the
 * counts to a shared store such as Redis) before relying on it.
 */
export function createRateLimiter({ limit, windowMs, maxKeys = 5000 }: { limit: number; windowMs: number; maxKeys?: number }) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return {
    check(key: string, now: number = Date.now()): { ok: true } | { ok: false; retryAfterSec: number } {
      let entry = hits.get(key);
      if (!entry || now >= entry.resetAt) {
        if (hits.size >= maxKeys) {
          for (const [k, v] of hits) if (now >= v.resetAt) hits.delete(k);
          if (hits.size >= maxKeys) hits.delete(hits.keys().next().value as string);
        }
        entry = { count: 0, resetAt: now + windowMs };
        hits.set(key, entry);
      }
      entry.count++;
      if (entry.count > limit) return { ok: false, retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
      return { ok: true };
    },
  };
}

/**
 * Reads a request body as UTF-8 text, giving up as soon as it passes `maxBytes`, so an oversized
 * or endless upload is never buffered in full. Counts bytes, not characters.
 */
export async function readLimitedBody(
  body: ReadableStream<Uint8Array> | null,
  maxBytes: number,
): Promise<{ ok: true; text: string } | { ok: false }> {
  if (!body) return { ok: true, text: "" };
  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel().catch(() => {});
      return { ok: false };
    }
    chunks.push(value);
  }
  const all = new Uint8Array(size);
  let offset = 0;
  for (const c of chunks) {
    all.set(c, offset);
    offset += c.byteLength;
  }
  return { ok: true, text: new TextDecoder().decode(all) };
}

export type HistoryMessage = ChatMessage & { error?: boolean };

/**
 * Turns the widget's chat log into history that passes validateChatRequest: alternating turns that
 * start and end with the visitor, within the limits above. Failed and empty replies are left out,
 * and so is the question a failed reply answered, so the visitor's next question goes through
 * instead of two questions in a row being rejected.
 */
export function toChatPayload(history: HistoryMessage[]): ChatMessage[] {
  const turns: ChatMessage[] = [];
  for (const m of history) {
    if (m.error || !m.content.trim()) continue;
    const last = turns[turns.length - 1];
    if (m.role === "user") {
      if (last?.role === "user") turns.pop();
      turns.push({ role: "user", content: m.content.slice(0, LIMITS.userChars) });
    } else if (last?.role === "user") {
      turns.push({ role: "assistant", content: m.content.slice(0, LIMITS.assistantChars) });
    }
  }
  let recent = turns.slice(-LIMITS.messages);
  // Drop the oldest turns until the whole conversation fits the server's total limit, so a long
  // chat keeps working instead of failing every message from then on.
  const size = (ms: ChatMessage[]) => ms.reduce((n, m) => n + m.content.length, 0);
  while (recent.length > 1 && size(recent) > LIMITS.totalChars) recent = recent.slice(1);
  while (recent.length && recent[0].role !== "user") recent = recent.slice(1);
  return recent;
}
