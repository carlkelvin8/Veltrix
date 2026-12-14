/**
 * Splits text into its first sentence (shown large as a lead) and the rest. A sentence ends at
 * ". ", "? " or "! " followed by a capital letter or digit, so dots inside words ("Next.js",
 * "v2.5") and lower-case continuations ("e.g. dashboards") don't split it.
 */
export function splitLead(text: string): { lead: string; rest: string } {
  const t = text.trim();
  const m = /[.?!]\s+(?=[A-Z0-9"“])/.exec(t);
  if (!m) return { lead: t, rest: "" };
  const end = m.index + 1;
  return { lead: t.slice(0, end).trim(), rest: t.slice(end).trim() };
}
