/**
 * Turns a chat with Izi into the Details text of the contact form, in the visitor's own words.
 * Pure functions, no imports, so the tests run them under plain Node.
 */

/** sessionStorage key and window event that carry the text from the chat to the form. */
export const BRIEF_KEY = "izi-brief";
export const BRIEF_EVENT = "izi:brief";

/** The form's Details limit (ContactForm's LIMITS.message). */
const MAX = 2000;

type Line = { role: "user" | "assistant"; content: string };

/**
 * The visitor's messages, in order, one per line. Izi's replies and the canned suggestion buttons
 * (`skip`) are left out, and no label is added, so the form's minimum still counts only their words.
 */
export function briefFromChat(messages: readonly Line[], skip: readonly string[], max = MAX): string {
  const canned = new Set(skip.map((s) => s.trim()));
  return messages
    .filter((m) => m.role === "user")
    .map((m) => m.content.trim())
    .filter((t) => t && !canned.has(t))
    .join("\n")
    .slice(0, max)
    .trim();
}

/**
 * Adds the chat text below what the visitor already typed, within the limit. Only lines the form
 * doesn't already hold are added, so sending a longer chat a second time adds just what's new.
 */
export function mergeBrief(current: string, incoming: string, max = MAX): string {
  const now = current.trim();
  const have = new Set(now.split("\n").map((l) => l.trim()).filter(Boolean));
  const fresh = incoming
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !have.has(l));
  if (!fresh.length) return current;
  const add = fresh.join("\n");
  return (now ? `${now}\n\n${add}` : add).slice(0, max);
}
