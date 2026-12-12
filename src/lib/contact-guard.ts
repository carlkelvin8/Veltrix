// Validation and email building for POST /api/contact. Pure and dependency-free so it can be unit
// tested with plain Node (tests/contact.test.mjs). Mirrors the checks in components/ContactForm.tsx.

export const CONTACT_LIMITS = { name: 80, email: 120, message: 2000, messageMin: 20 } as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type Brief = { type: string; budget: string; message: string; name: string; email: string };
type Field = keyof Brief;

export type BriefResult =
  | { ok: true; brief: Brief; spam: boolean }
  | { ok: false; code: "VALIDATION_ERROR"; message: string; fields: Field[] };

/**
 * Checks a submitted brief. Project type and budget must be one of the form's own options. A filled
 * `company` field (a honeypot hidden from people) marks the submission as spam.
 */
export function validateBrief(body: unknown, options: { projectTypes: string[]; budgets: string[] }): BriefResult {
  if (typeof body !== "object" || body === null) {
    return { ok: false, code: "VALIDATION_ERROR", message: "Body must be a JSON object.", fields: [] };
  }
  const raw = body as Record<string, unknown>;
  const str = (k: string) => (typeof raw[k] === "string" ? (raw[k] as string).trim() : null);
  const bad: Field[] = [];

  const type = str("type");
  if (!type || !options.projectTypes.includes(type)) bad.push("type");
  const budget = str("budget") ?? "";
  if (budget && !options.budgets.includes(budget)) bad.push("budget");
  const message = str("message");
  if (!message || message.length < CONTACT_LIMITS.messageMin || message.length > CONTACT_LIMITS.message) bad.push("message");
  const name = str("name");
  if (!name || name.length > CONTACT_LIMITS.name) bad.push("name");
  const email = str("email");
  if (!email || email.length > CONTACT_LIMITS.email || !EMAIL_RE.test(email)) bad.push("email");

  if (bad.length) {
    return { ok: false, code: "VALIDATION_ERROR", message: `Please check: ${bad.join(", ")}.`, fields: bad };
  }
  const spam = typeof raw.company === "string" && raw.company.trim() !== "";
  return { ok: true, brief: { type: type!, budget, message: message!, name: name!, email: email! }, spam };
}

const oneLine = (s: string) => s.replace(/[\r\n\t]+/g, " ").trim();

/** The email the team receives: plain text only, with the visitor as reply-to. */
export function buildEmail(brief: Brief, { to, from }: { to: string; from: string }) {
  const name = oneLine(brief.name);
  return {
    from,
    to: [to],
    reply_to: brief.email,
    subject: `New project: ${brief.type} (from ${name})`,
    text: [
      `New project brief from the IzipCore website`,
      ``,
      `Project type: ${brief.type}`,
      `Budget: ${brief.budget || "Not specified"}`,
      ``,
      brief.message,
      ``,
      `${name}`,
      brief.email,
      ``,
      `Reply to this email to answer them directly.`,
    ].join("\n"),
  };
}
