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

// Real work first, then the remaining sample entries. Each one gets its own page at /work/<slug>.
export const projects: Project[] = [
  {
    slug: "achievia",
    title: "Achievia",
    category: "Mobile app and admin",
    summary:
      "A self-paced review app for the MedTech board exam (MTLE), with a landing site and a staff admin portal for managing students, content and subscriptions.",
    year: "2026",
    role: "Mobile app, admin portal and website",
    stack: ["Android", "iOS", "Web admin"],
    challenge:
      "Achievia wanted to help Medical Technology students and repeat examinees prepare for the MTLE on their own schedule. That meant a large question bank students could practise from anywhere, realistic mock boards, and a way for the team to manage students, content and subscriptions without touching code.",
    approach:
      "We built three parts that work together: a mobile app for Android and iOS where students study and take mock exams, a staff admin portal for running the review programme, and a landing site that explains the app, its plans and the free trial. Study tools, timed exams and results were designed around how board-exam reviewers actually study.",
    outcome:
      "The landing site and admin portal are live at achieviareview.com, and the Android and iOS apps are preparing for store release.",
    client: "Achievia",
    duration: "4+ months",
    services: ["Mobile app development", "Admin portal", "Landing website"],
    features: [
      { title: "Study decks and practice", text: "Active-recall decks, topic practice, picture-based questions, mnemonics and a terminology search across 12 subjects." },
      { title: "Board exam simulator", text: "Timed mock boards per subject with automatic GWA, pass or fail remarks, rationales and performance analytics." },
      { title: "Staff admin portal", text: "One place to manage students and sections, the question bank and study content, and subscription plans." },
    ],
    art: "dashboard",
    image: {
      src: "/work/achievia.jpg",
      width: 1440,
      height: 900,
      alt: "Achievia home page: a 3D heart on a deep blue background with the headline “Pass your MedTech board exam with confidence”",
    },
    url: "https://achieviareview.com/",
  },
  {
    slug: "ai-clinforce",
    title: "AI ClinForce",
    category: "AI and backend",
    summary:
      "AI candidate matching and the backend behind a clinical hiring platform, where employers post jobs and screen clinicians and clinicians apply and track their applications.",
    year: "2026",
    role: "AI matching and backend development",
    stack: ["Laravel", "Vue"],
    challenge:
      "AI ClinForce connects healthcare employers with nurses, medical technologists and other clinicians. Employers needed to get from a long list of applicants to the right shortlist quickly, and the platform needed a dependable core for jobs, applications and both kinds of accounts.",
    approach:
      "We built the backend that runs the platform: employer and clinician accounts, job posts, applications and the hiring pipeline from applied to hired. On top of it we added AI candidate matching, which scores each applicant against a job so employers can see the strongest fits first.",
    outcome:
      "AI-powered candidate matching is live on app.aiclinforce.com, and employers see a match score for each applicant as they screen.",
    client: "AI ClinForce Partners",
    duration: "4+ months",
    services: ["AI matching", "Backend and API"],
    features: [
      { title: "AI candidate matching", text: "Each applicant gets a match score for the job, so employers can start with the strongest fits." },
      { title: "Hiring pipeline", text: "Applications move from applied to shortlisted, interview and hired, with the numbers employers track." },
      { title: "Two kinds of accounts", text: "Employers post jobs and screen candidates; clinicians browse roles, apply and follow their applications." },
    ],
    art: "ai",
    image: {
      src: "/work/aiclinforce.jpg",
      width: 1440,
      height: 900,
      alt: "AI ClinForce home page: the headline “The modern way to hire clinical talent” beside an employer dashboard with a hiring pipeline and AI match scores",
    },
    url: "https://app.aiclinforce.com/",
  },
  {
    slug: "lesgo",
    title: "LeSgo",
    category: "Mobile app and backend",
    summary:
      "The customer app and backend for an all-in-one transport platform: food delivery, errands, cargo, rides and travel booking in a single Android app.",
    year: "2026",
    role: "Customer app and backend development",
    stack: ["Flutter", "Laravel"],
    challenge:
      "LESGO Courier Services offers food delivery, errands, long-haul cargo, rides and travel bookings. Customers needed one app for all of them instead of a separate service for each, with live updates on every order and ride.",
    approach:
      "We built the Flutter customer app and the Laravel backend behind it. Each service has its own booking flow inside one app, under a single customer account, with live tracking on every order and ride.",
    outcome:
      "The LeSgo customer app is live on Google Play, with food delivery, errands, cargo, rides and travel booking in one place.",
    client: "LESGO Courier Services",
    duration: "4+ months",
    services: ["Mobile app development", "Backend and API"],
    features: [
      { title: "Five services, one app", text: "LesEat, LesGo and LesBuy, Lescargo, LesRide and LesTravel, each with its own booking flow." },
      { title: "Real-time tracking", text: "Live updates on every order and ride, from pickup to drop-off." },
      { title: "Rides your way", text: "Choose a car, motorcycle or tricycle, or reserve seats and private vans for longer trips." },
    ],
    art: "api",
    image: {
      src: "/work/lesgo.jpg",
      width: 1440,
      height: 900,
      alt: "LeSgo app icon on a purple tile with its five services: LesEat, LesGo and LesBuy, Lescargo, LesRide and LesTravel",
    },
    url: "https://play.google.com/store/apps/details?id=com.lesgo_customer",
  },
  {
    slug: "pili-adheseal",
    title: "Pili AdheSeal",
    category: "Company website",
    summary:
      "A company website for a Batangas maker of bio-based adhesives and sealants, built to present its product lines and invite custom-formulation inquiries.",
    year: "2026",
    role: "Website development",
    stack: ["Next.js"],
    challenge:
      "Pili AdheSeal turns agricultural waste into industrial adhesives and sealants for sectors from construction to aviation. A new, bio-based material needs explaining, so the company wanted a website that tells engineers and buyers what it makes and how it works with them, and makes the next step obvious.",
    approach:
      "We built a scroll-led home page that moves from the mission to the five product lines, a four-step process from consultation to commercial production, the industries served and the recognition the company has earned. Every product points to a custom-formulation request, so interest turns into a conversation.",
    outcome:
      "The site is live at pili-adheseal.com, giving the team one place to send customers, partners and press.",
    client: "Pili AdheSeal Inc.",
    duration: "4 weeks",
    services: ["Website development", "Responsive build"],
    features: [
      { title: "Product lines at a glance", text: "Five product lines, each with a short pitch and a direct request for a custom formulation." },
      { title: "How they work", text: "A four-step path from technical consultation to commercial production, plus the eight industries served." },
      { title: "Recognition and press", text: "Awards, press features and partner logos in one place, so new visitors can see who backs the company." },
    ],
    art: "saas",
    image: {
      src: "/work/pili-adheseal.jpg",
      width: 1440,
      height: 900,
      alt: "Pili AdheSeal home page: the headline “Sustainable Solutions” on a deep green background with buttons for products and contact",
    },
    url: "https://pili-adheseal.com/",
  },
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
