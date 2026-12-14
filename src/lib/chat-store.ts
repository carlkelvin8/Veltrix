/**
 * Keeps Izi's chat in sessionStorage, so it survives moving between pages and reloads and is gone
 * when the tab closes. Storage can be edited by anyone with the page open, so what comes back is
 * checked like any other input: only known fields, known faces and the chat's own length limits.
 * Pure functions, no imports, so the tests run them under plain Node.
 */

/** sessionStorage key for the conversation. */
export const CHAT_KEY = "izi-chat";
/** Messages kept: more than the API's 16-message history, so the visible chat reads naturally. */
export const MAX_SAVED = 40;

// The chat's own limits (chat-guard's LIMITS.userChars and assistantChars).
const MAX_CHARS = { user: 800, assistant: 2400 } as const;
const CODE = /^[A-Z_]{1,40}$/;

export type StoredMsg = {
  role: "user" | "assistant";
  content: string;
  reaction?: string;
  error?: boolean;
  code?: string;
};

/** The conversation as text for storage, without a reply that is still streaming in. */
export function saveChat(messages: readonly StoredMsg[]): string {
  const done = messages.filter((m) => m.content.trim());
  return JSON.stringify(done.slice(-MAX_SAVED));
}

/** The saved conversation, or an empty one when nothing usable was saved. */
export function restoreChat(raw: string | null, reactions: readonly string[]): StoredMsg[] {
  if (!raw) return [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  const out: StoredMsg[] = [];
  for (const item of data.slice(-MAX_SAVED)) {
    if (typeof item !== "object" || item === null) continue;
    const { role, content, reaction, error, code } = item as Record<string, unknown>;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string" || !content.trim()) continue;
    const msg: StoredMsg = { role, content: content.slice(0, MAX_CHARS[role]) };
    if (typeof reaction === "string" && reactions.includes(reaction)) msg.reaction = reaction;
    if (error === true) msg.error = true;
    if (typeof code === "string" && CODE.test(code)) msg.code = code;
    out.push(msg);
  }
  return out;
}
