/**
 * Izi's page awareness. On a case study Izi greets the visitor about that project and offers
 * questions about it, and the server adds that case study's details to the system prompt.
 *
 * The browser only sends the slug of the page it is on. The server accepts it only when it names
 * a real project (`trustedSlug`), and builds the prompt note from the site's own data, so nothing
 * the visitor controls reaches the prompt this way. Imports nothing, so tests can load it directly.
 */

/** What the browser needs per project: kept this small so the case texts stay off the client. */
export type IziProject = { slug: string; title: string; placeholder?: boolean };

/** The fields the server's prompt note uses. `Project` from the site data fits it. */
export type IziCaseProject = IziProject & {
  category: string;
  summary: string;
  stack: string[];
  challenge: string;
  approach: string;
  outcome: string;
  features?: { title: string; text: string }[];
};

export const HOME_GREETING =
  "Hi, I'm Izi! I can tell you what IzipCore builds, how a project runs, or help you get one started. What are you working on?";
export const HOME_SUGGESTIONS = ["What do you build?", "How does a project work?", "How do I get a quote?", "Pwede ba mag-Tagalog?"];

const projectGreeting = (title: string) =>
  `Hi, I'm Izi! Looking at ${title}? I can tell you how the team built it, or how a project like it could work for you.`;
const projectSuggestions = (title: string) => [
  `How was ${title} built?`,
  `Could you build something like ${title}?`,
  "How long does a project like this take?",
  "How do I get a quote?",
];

/** The slug in a case study path ("/work/achievia"), or null for any other page. */
export function caseSlug(pathname: string): string | null {
  const m = /^\/work\/([a-z0-9-]+)\/?$/.exec(pathname);
  return m ? m[1] : null;
}

/** The slug if it names a real (non-placeholder) project, else null. Anything else is ignored. */
export function trustedSlug(value: unknown, projects: readonly IziProject[]): string | null {
  if (typeof value !== "string") return null;
  return projects.some((p) => p.slug === value && !p.placeholder) ? value : null;
}

/** Greeting and suggested questions for a page. */
export function iziContext(pathname: string, projects: readonly IziProject[]) {
  const slug = trustedSlug(caseSlug(pathname), projects);
  const project = slug ? projects.find((p) => p.slug === slug) : undefined;
  if (!project) return { slug: null, greeting: HOME_GREETING, suggestions: HOME_SUGGESTIONS };
  return { slug: project.slug, greeting: projectGreeting(project.title), suggestions: projectSuggestions(project.title) };
}

/** Every canned question on any page. Tapping one isn't the visitor describing a project. */
export function cannedQuestions(projects: readonly IziProject[]): string[] {
  const all = new Set(HOME_SUGGESTIONS);
  for (const p of projects) if (!p.placeholder) for (const s of projectSuggestions(p.title)) all.add(s);
  return [...all];
}

/** Extra system prompt text for a case study page, from the site's own data. Empty otherwise. */
export function pageNote(slug: string | null, projects: readonly IziCaseProject[]): string {
  const p = slug ? projects.find((x) => x.slug === slug && !x.placeholder) : undefined;
  if (!p) return "";
  const features = (p.features ?? []).map((f) => `- ${f.title}: ${f.text}`).join("\n");
  return `
Current page
The visitor is reading the ${p.title} case study, so "this project" or "it" usually means ${p.title}, unless the conversation so far is clearly about another project. The contact form is on the home page (link /#contact).
${p.title} (${p.category}, built with ${p.stack.join(" and ")}): ${p.summary}
Challenge: ${p.challenge}
Approach: ${p.approach}
Outcome: ${p.outcome}${features ? `\nKey features:\n${features}` : ""}
`.trim();
}
