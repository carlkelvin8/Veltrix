import { site } from "@/data/site";

/**
 * Public address of the site, used for canonical links, the sitemap and share previews.
 * Set NEXT_PUBLIC_SITE_URL (for example https://izipcore.com) in the hosting environment.
 * On Vercel the production domain is picked up automatically; locally it falls back to localhost.
 */
export const siteUrl = (() => {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
  return raw.replace(/\/+$/, "");
})();

/** Short description for search results and share previews (kept under ~160 characters). */
export const siteDescription =
  "IzipCore designs and builds web apps, dashboards, backends and AI features for startup founders: clean to use, solid underneath, ready to grow.";

/** Share image for every page, generated from the site's own fonts and colours. */
export const shareImage = {
  url: "/og/izipcore.png",
  width: 1200,
  height: 630,
  alt: `${site.name}: software and AI, engineered with care.`,
};

/** Serialises JSON-LD safely for a <script> tag (a "<" in the data cannot close the tag). */
export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\u003c") };
}
