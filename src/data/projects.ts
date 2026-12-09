export type ProjectArt = "saas" | "dashboard" | "api" | "ai";

export type Project = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  year: string;
  role: string;
  stack: string[];
  challenge: string;
  approach: string;
  outcome: string;
  /** Illustration used for the project card and case study header. */
  art: ProjectArt;
  /** true = sample content. Set to false (or delete the flag) once you've replaced it with a real project. */
  placeholder?: boolean;
};

// Replace these sample entries with your real work. Each one gets its own page at /work/<slug>.
export const projects: Project[] = [
  {
    slug: "sample-subscription-saas",
    title: "Subscription SaaS",
    category: "Web app",
    summary: "Sample entry: a multi-tenant web app with accounts, plans and automated reminders.",
    year: "2026",
    role: "Design and full-stack development",
    stack: ["Next.js", "TypeScript", "PostgreSQL"],
    challenge: "Describe the problem the client had and why it mattered to their business.",
    approach: "Explain how you scoped, designed and built the solution, and the key decisions you made.",
    outcome: "Share the result: what shipped, what changed for the client, and any numbers you can stand behind.",
    art: "saas",
    placeholder: true,
  },
  {
    slug: "sample-operations-dashboard",
    title: "Operations dashboard",
    category: "Dashboard",
    summary: "Sample entry: an admin panel that turns daily operations data into one clear view.",
    year: "2026",
    role: "Product design and front-end development",
    stack: ["React", "TypeScript", "REST API"],
    challenge: "Describe the problem the client had and why it mattered to their business.",
    approach: "Explain how you scoped, designed and built the solution, and the key decisions you made.",
    outcome: "Share the result: what shipped, what changed for the client, and any numbers you can stand behind.",
    art: "dashboard",
    placeholder: true,
  },
  {
    slug: "sample-mobile-api",
    title: "Mobile app API",
    category: "Backend",
    summary: "Sample entry: a secure API powering a client's iOS and Android apps.",
    year: "2026",
    role: "Backend architecture and development",
    stack: ["NestJS", "TypeScript", "PostgreSQL"],
    challenge: "Describe the problem the client had and why it mattered to their business.",
    approach: "Explain how you scoped, designed and built the solution, and the key decisions you made.",
    outcome: "Share the result: what shipped, what changed for the client, and any numbers you can stand behind.",
    art: "api",
    placeholder: true,
  },
  {
    slug: "sample-ai-assistant",
    title: "AI assistant",
    category: "AI",
    summary: "Sample entry: an in-product assistant that answers questions from a client's own data.",
    year: "2026",
    role: "AI integration and development",
    stack: ["Next.js", "TypeScript", "LLM API"],
    challenge: "Describe the problem the client had and why it mattered to their business.",
    approach: "Explain how you scoped, designed and built the solution, and the key decisions you made.",
    outcome: "Share the result: what shipped, what changed for the client, and any numbers you can stand behind.",
    art: "ai",
    placeholder: true,
  },
];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}
