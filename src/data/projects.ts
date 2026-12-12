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
  /** Illustration used for the project card and case study header when there is no `image`. */
  art: ProjectArt;
  /** Real screenshot (in /public/work), filling the card instead of the illustration. */
  image?: { src: string; width: number; height: number; alt: string };
  /** Public address of the shipped product, linked from the case study. */
  url?: string;
  /** Optional extras for the case study page. Sections without data are hidden. */
  client?: string;
  duration?: string;
  services?: string[];
  features?: { title: string; text: string }[];
  /** Headline numbers. Only use results you can stand behind. */
  results?: { value: string; label: string }[];
  quote?: { text: string; author: string; role: string };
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
    client: "Sample client",
    duration: "12 weeks",
    services: ["Product design", "Full-stack development", "Billing and payments", "Launch support"],
    features: [
      { title: "Accounts and teams", text: "Sign-up, invites and roles so each customer can manage their own workspace." },
      { title: "Plans and billing", text: "Subscription plans, trials and invoices handled without manual work." },
      { title: "Automated reminders", text: "Scheduled emails that nudge users at the right moment, set up once." },
    ],
    results: [
      { value: "00", label: "Sample metric: replace with a real result" },
      { value: "00%", label: "Sample metric: replace with a real result" },
      { value: "00", label: "Sample metric: replace with a real result" },
    ],
    quote: { text: "Sample quote: add a short line from your client about working with you.", author: "Client name", role: "Role, Company" },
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
    client: "Sample client",
    duration: "8 weeks",
    services: ["Product design", "Front-end development", "Data visualisation"],
    features: [
      { title: "One clear overview", text: "The day's key numbers on a single screen, readable at a glance." },
      { title: "Filters that stick", text: "Saved views so each team sees the data that matters to them." },
      { title: "Exports and reports", text: "Share a snapshot with stakeholders in one click." },
    ],
    results: [
      { value: "00", label: "Sample metric: replace with a real result" },
      { value: "00%", label: "Sample metric: replace with a real result" },
      { value: "00", label: "Sample metric: replace with a real result" },
    ],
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
    client: "Sample client",
    duration: "10 weeks",
    services: ["Backend architecture", "API development", "Security review"],
    features: [
      { title: "Secure by default", text: "Token auth, rate limits and input validation on every endpoint." },
      { title: "Built for mobile", text: "Lean responses and pagination tuned for iOS and Android clients." },
      { title: "Documented", text: "An API reference the app developers can rely on." },
    ],
    results: [
      { value: "00", label: "Sample metric: replace with a real result" },
      { value: "00%", label: "Sample metric: replace with a real result" },
    ],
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
    client: "Sample client",
    duration: "6 weeks",
    services: ["AI integration", "Product design", "Full-stack development"],
    features: [
      { title: "Answers from your data", text: "Responses grounded in the client's own documents, with sources." },
      { title: "Guardrails", text: "Clear limits on what the assistant will and won't answer." },
      { title: "Feedback loop", text: "Users rate answers so quality can be tracked and improved." },
    ],
    results: [
      { value: "00", label: "Sample metric: replace with a real result" },
      { value: "00%", label: "Sample metric: replace with a real result" },
      { value: "00", label: "Sample metric: replace with a real result" },
    ],
    quote: { text: "Sample quote: add a short line from your client about working with you.", author: "Client name", role: "Role, Company" },
    art: "ai",
    placeholder: true,
  },
];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}
