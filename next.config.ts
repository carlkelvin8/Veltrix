import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Content Security Policy. Everything the site loads (scripts, fonts, images, analytics, the chat
// and contact APIs) comes from its own origin, so the policy allows little beyond 'self'.
// 'unsafe-inline' stays on scripts and styles because the pages are prerendered: Next.js inlines its
// page data and there is no per-request nonce (a nonce would make every page render on demand).
// The rest still blocks plugins, framing, <base> hijacking, posting forms elsewhere and loading
// scripts or fetching from other origins.
const csp = [
  "default-src 'self'",
  // Dev only: React uses eval for error stacks, and Vercel Analytics loads its debug script.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval' https://va.vercel-scripts.com" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  // mailto: is the contact form's fallback when JavaScript is off.
  "form-action 'self' mailto:",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  // Browsers ignore this over plain http, so it is safe locally.
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Older browsers that don't read frame-ancestors.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // 90 is for the team group photo: its faces are small, so the default 75 shows as blur.
    qualities: [75, 90],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
