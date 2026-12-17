// Edit this file to change the site's name, contact details and copy.
export const site = {
  name: "IzipCore",
  shortName: "IzipCore",
  email: "izipcore@gmail.com",
  // Social profiles, shown in the footer and listed as `sameAs` in the structured data.
  links: [
    { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61597658210098" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/izip-core-166338456/" },
    { label: "X", href: "https://x.com/IzipCore" },
  ],
  hero: {
    // Short line above the headline saying what we build.
    eyebrow: "Web apps · Dashboards · AI features",
    // The title is shown as `title` followed by `accent` (the accent is set in the gold serif italic).
    title: "Software and AI,",
    accent: "engineered with care.",
    text: "IzipCore designs and builds web apps, dashboards and intelligent tools for startup founders: clean to use, solid underneath, and ready to grow.",
  },
};

export type ServiceIcon = "app" | "dashboard" | "api" | "ai";

export const services: { title: string; text: string; icon: ServiceIcon; points: string[] }[] = [
  {
    title: "Web apps and SaaS",
    text: "Full-stack products from first prototype to production: accounts, billing, roles and everything around them.",
    icon: "app",
    points: ["Accounts and roles", "Subscriptions and billing", "Admin tooling"],
  },
  {
    title: "Dashboards and admin panels",
    text: "Clear interfaces for your data and your team, so decisions and day-to-day operations get faster.",
    icon: "dashboard",
    points: ["Live metrics", "Reports and exports"],
  },
  {
    title: "Mobile app backends",
    text: "Secure, well-documented APIs that your mobile apps can rely on as your user base grows.",
    icon: "api",
    points: ["REST APIs", "Auth and push"],
  },
  {
    title: "AI-powered features",
    text: "Practical AI built into your product: assistants, automation and smart search that solve a real problem.",
    icon: "ai",
    points: ["Assistants on your data", "Automation", "Smart search"],
  },
];

export const principles = [
  { title: "Clean to use", text: "Interfaces your users understand on the first visit, with nothing in the way of the task." },
  { title: "Solid underneath", text: "Typed code, tested flows and secure defaults, so the product holds up in production." },
  { title: "Ready to grow", text: "Architecture that leaves room for new features, more users and a bigger team." },
];

// Team shown on the home page. `bio` is optional: leave it empty to hide it. Photos live in /public/team.
// Short points shown beside the team heading.
export const teamPoints = ["No hand-offs", "Design and engineering in-house", "One team, start to finish"];

// Group photo shown above the individual cards: a transparent cutout that stands on the ivory.
// Set `photo` to "" to hide it.
export const teamPhoto = {
  photo: "/team/team-group.webp",
  width: 1756,
  height: 934,
};

export const team = [
  {
    name: "Kent Clark Sto Domingo",
    role: "CMO",
    bio: "",
    photo: "/team/member-1.webp",
    width: 1086,
    height: 1448,
  },
  {
    name: "Carl Manahan",
    role: "CEO",
    bio: "",
    photo: "/team/member-2.webp",
    width: 1086,
    height: 1448,
  },
  {
    name: "Joshua Abella",
    role: "COO",
    bio: "",
    photo: "/team/member-3.webp",
    width: 1334,
    height: 2000,
  },
  {
    name: "Jhoiza Mae Lampano",
    role: "CFO",
    bio: "",
    photo: "/team/member-4.webp",
    width: 1086,
    height: 1448,
  },
];

// `when` is a rough guide shown beside each step; adjust it to how you actually work.
export const process = [
  {
    title: "Discover",
    when: "Week 1",
    text: "We learn your goals, users and constraints, then agree on a focused scope.",
    deliverables: ["Scope", "Priorities", "Estimate"],
  },
  {
    title: "Design",
    when: "Weeks 1-3",
    text: "Flows and interfaces you can click through before any heavy building starts.",
    deliverables: ["User flows", "Clickable prototype"],
  },
  {
    title: "Build",
    when: "Weekly releases",
    text: "Iterative delivery in small releases, with working software you can try every week.",
    deliverables: ["Weekly demos", "Staging link"],
  },
  {
    title: "Launch",
    when: "Go-live and after",
    text: "Deployment, handover and support, so the product keeps working after go-live.",
    deliverables: ["Deployment", "Handover", "Support"],
  },
];

// Options for the contact form. Edit freely.
export const projectTypes = ["Web app or SaaS", "Dashboard", "Backend or API", "AI feature", "Something else"];
export const budgets = ["Under $5k", "$5k to $15k", "$15k to $40k", "$40k+", "Not sure yet"];

// "What happens next" list beside the contact form.
export const contactSteps = [
  "We read your message and reply with a few questions.",
  "A short call to understand the goal and agree the scope.",
  "You get a clear plan, timeline and estimate.",
];

// Shown in the hero ("Built with") and the marquee band. Keep it to what the case studies actually use.
export const stack = ["Flutter", "Laravel", "Vue", "Next.js", "React", "TypeScript", "Supabase", "PostgreSQL"];
