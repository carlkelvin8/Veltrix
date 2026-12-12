# IzipCore: portfolio site

A Next.js (App Router, TypeScript) portfolio for IzipCore ("Intelligence at the core"), using the navy, blue-to-purple and teal "Ci" branding. No CSS framework and no external requests at runtime: the Manrope font is bundled locally, and the Anton display font is downloaded and self-hosted by Next.js at build time (the build machine needs internet access).

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve the production build
```

## Make it yours

| What | Where |
| --- | --- |
| Name, email, social links, hero text, services, process, tech chips | `src/data/site.ts` |
| Portfolio projects (each gets its own page at `/work/<slug>`; `art` picks the illustration: `saas`, `dashboard`, `api` or `ai`) | `src/data/projects.ts` |
| Project illustrations | `src/components/ProjectArt.tsx` |
| Colours, spacing, layout | `src/app/globals.css` (CSS variables at the top) |
| Logo mark | `src/components/Logo.tsx` and `src/app/icon.svg` |

The four projects in `projects.ts` are **sample entries** (marked `placeholder: true`, and shown with a "Sample" tag). Replace them with real work and remove the flag. Also replace the placeholder email in `site.ts`.

## Deploy

Push to GitHub and import the repo in Vercel (no configuration needed), or run `npm run build && npm start` on any Node host.
