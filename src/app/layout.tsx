import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Anton, Nunito } from "next/font/google";
import "./globals.css";
import "./scroll.css";
import { site } from "@/data/site";
import { shareImage, siteDescription, siteUrl } from "@/lib/seo";
import { Effects } from "@/components/Effects";
import { Cursor } from "@/components/Cursor";
import { ScrollProgress } from "@/components/ScrollProgress";
import { ChatBot } from "@/components/ChatBot";
import { projects } from "@/data/projects";
import { Analytics } from "@vercel/analytics/next";

// Izi only needs each case study's slug and title; the full texts stay on the server.
const chatProjects = projects.filter((p) => !p.placeholder).map(({ slug, title }) => ({ slug, title }));

const manrope = localFont({
  src: [
    { path: "../fonts/manrope-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/manrope-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../fonts/manrope-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../fonts/manrope-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-sans",
  display: "swap",
});

// Self-hosted by Next.js at build time: no request to Google is made by visitors' browsers.
const display = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

// Izi's chat voice: rounded and friendly like the mascot. Variable font, so every weight comes in
// one file. Not preloaded: the chat starts closed, so pages don't pay for it up front.
const chat = Nunito({
  subsets: ["latin"],
  variable: "--font-chat",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${site.name} | Web apps, dashboards and AI`, template: `%s | ${site.name}` },
  description: siteDescription,
  applicationName: site.name,
  keywords: ["software development", "web app development", "dashboards", "backend development", "AI features", "Next.js", "startups"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_US",
    url: "/",
    title: `${site.name}: software and AI, engineered with care`,
    description: siteDescription,
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name}: software and AI, engineered with care`,
    description: siteDescription,
    images: [shareImage],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${manrope.variable} ${display.variable} ${chat.variable}`} suppressHydrationWarning>
      <head>
        {/* Marks JS as available before paint so scroll-reveal never hides content for no-JS visitors. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body id="top">
        <a href="#main" className="skip-link">Skip to content</a>
        <div className="bg-layer" aria-hidden="true" />
        {children}
        <Effects />
        <Cursor />
        <ScrollProgress />
        <ChatBot projects={chatProjects} />
        {/* Cookieless page views; only reports once Analytics is switched on in the Vercel project. */}
        <Analytics />
      </body>
    </html>
  );
}
