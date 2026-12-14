/**
 * The face Izi pulls in the chat. Each name matches an avatar in public/izi/face/<name>.webp,
 * all cut from the same box of the official renders so Izi keeps one size across faces.
 * Pure functions, no imports, so the tests run them under plain Node.
 */
export const REACTIONS = ["neutral", "happy", "thinking", "working", "sleepy", "excited", "waving", "cheerful"] as const;
export type IziReaction = (typeof REACTIONS)[number];

// Whole words only (\b), case-insensitive. Tagalog alongside English, since visitors use both.
const THANKS = /\b(thanks?|thank you|thx|ty|salamat|appreciate it)\b/i;
const PROJECT = /\b(quote|quotation|price|pricing|cost|budget|estimate|hire|start(ing)?|kickoff|mvp|magkano|presyo|bayad)\b/i;
const GREETING = /\b(hi|hello|hey|yo|kumusta|kamusta|musta|good (morning|afternoon|evening))\b/i;

/** Whether the visitor is talking about starting a project; the chat then offers to send a brief. */
export function hasProjectIntent(userText: string): boolean {
  return PROJECT.test(userText);
}

/** How Izi reacts to a reply he has just given, from what the visitor asked. */
export function reactionForReply(userText: string): IziReaction {
  if (THANKS.test(userText)) return "cheerful";
  if (hasProjectIntent(userText)) return "excited";
  if (GREETING.test(userText)) return "waving";
  return "happy";
}

/** How Izi looks when a reply did not come: the API error code, or STOPPED when the visitor stopped it. */
export function reactionForError(code: string | undefined): IziReaction {
  if (code === "CHAT_UNAVAILABLE" || code === "RATE_LIMITED") return "sleepy";
  if (code === "STOPPED") return "neutral";
  return "thinking";
}
