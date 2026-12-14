import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { notFound } from "next/navigation";
import { getProject } from "@/data/projects";
import { site } from "@/data/site";
import { fitText, shareAlt } from "@/lib/share-card";

// Each case study's share preview: a branded card with the project's name, summary and screenshot.
// Rendered once per project at build time (no request-time data), like the pages themselves.

const size = { width: 1200, height: 630 };

type Params = { params: Promise<{ slug: string }> };

export async function generateImageMetadata({ params }: Params) {
  const { slug } = await params;
  const project = getProject(slug);
  return [
    {
      id: "card",
      size,
      contentType: "image/png",
      alt: project ? shareAlt(project, site.name) : site.name,
    },
  ];
}

type Font = { name: string; data: ArrayBuffer; weight: 400 | 500 | 700; style: "normal" };

/**
 * next/og reads ttf, otf and woff but not woff2, which is all the bundled Manrope comes as, so the
 * fonts come from Google Fonts at build time (the build already needs it for Anton). Asked without a
 * browser user agent, Google serves TrueType.
 */
async function googleFont(family: string, weight: Font["weight"]): Promise<Font | null> {
  try {
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}`)
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1];
    if (!url) throw new Error("no TrueType source in the stylesheet");
    const res = await fetch(url);
    if (!res.ok) throw new Error(`font download returned ${res.status}`);
    return { name: family, data: await res.arrayBuffer(), weight, style: "normal" };
  } catch (error) {
    // The card still renders in the built-in font rather than failing the build.
    console.warn(`[og] could not load ${family} ${weight}:`, error instanceof Error ? error.message : error);
    return null;
  }
}

let fontsOnce: Promise<Font[]> | undefined;
const loadFonts = () =>
  (fontsOnce ??= Promise.all([googleFont("Anton", 400), googleFont("Manrope", 500), googleFont("Manrope", 700)]).then(
    (fonts) => fonts.filter((f): f is Font => f !== null),
  ));

async function screenshot(src: string) {
  const file = await readFile(join(process.cwd(), "public", src));
  const type = src.endsWith(".png") ? "image/png" : src.endsWith(".webp") ? "image/webp" : "image/jpeg";
  return `data:${type};base64,${file.toString("base64")}`;
}

/** The IzipCore "Ci" mark, as in src/components/Logo.tsx. */
function Mark({ size: px }: { size: number }) {
  return (
    <svg width={px} height={px} viewBox="0 0 96 96">
      <defs>
        <linearGradient id="ring" x1="0.15" y1="0.1" x2="0.85" y2="0.95">
          <stop offset="0" stopColor="#3B7BFF" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
      <path d="M70.6 23.7 A33 33 0 1 0 70.6 72.3" fill="none" stroke="url(#ring)" strokeWidth="8" strokeLinecap="round" />
      <circle cx="48" cy="35.5" r="5.2" fill="#14B8A6" />
      <rect x="44" y="45" width="8" height="21.5" rx="4" fill="#ffffff" />
    </svg>
  );
}

export default async function Image({ params }: Params) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const [fonts, shot] = await Promise.all([loadFonts(), project.image ? screenshot(project.image.src) : null]);
  const display = fonts.some((f) => f.name === "Anton") ? "Anton" : undefined;
  const body = fonts.some((f) => f.name === "Manrope") ? "Manrope" : undefined;
  // Without a screenshot the text gets the full width.
  const textWidth = shot ? 560 : 1000;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          backgroundColor: "#0B1029",
          backgroundImage:
            "radial-gradient(circle at 88% 12%, rgba(139, 92, 246, 0.35), transparent 45%), radial-gradient(circle at 70% 100%, rgba(59, 123, 255, 0.28), transparent 50%)",
          fontFamily: body,
          color: "#ffffff",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: textWidth + 128,
            height: "100%",
            padding: "56px 64px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Mark size={46} />
            <div style={{ display: "flex", fontSize: 30, fontWeight: 700, letterSpacing: -0.5 }}>
              <span style={{ color: "#3B7BFF" }}>Izip</span>
              <span style={{ color: "#8B5CF6" }}>Core</span>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", width: textWidth }}>
            <div
              style={{
                display: "flex",
                fontSize: 19,
                fontWeight: 700,
                letterSpacing: 3.5,
                textTransform: "uppercase",
                color: "#2DD4BF",
              }}
            >
              {`Case study · ${project.category}`}
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 14,
                fontFamily: display,
                fontSize: project.title.length > 11 ? 84 : 100,
                lineHeight: 1.02,
                textTransform: display ? "uppercase" : "none",
                fontWeight: display ? 400 : 700,
              }}
            >
              {project.title}
            </div>
            <div style={{ display: "flex", marginTop: 18, fontSize: 25, lineHeight: 1.45, color: "#C9CFE6" }}>
              {fitText(project.summary, shot ? 118 : 200)}
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            {[project.year, ...project.stack].slice(0, 4).map((chip) => (
              <div
                key={chip}
                style={{
                  display: "flex",
                  padding: "8px 16px",
                  borderRadius: 999,
                  border: "1px solid rgba(238, 241, 250, 0.22)",
                  backgroundColor: "rgba(238, 241, 250, 0.06)",
                  fontSize: 18,
                  fontWeight: 500,
                  color: "#EEF1FA",
                }}
              >
                {chip}
              </div>
            ))}
          </div>
        </div>

        {shot && project.image ? (
          // The screenshot runs off the right edge, like a window sliding into frame.
          <div
            style={{
              display: "flex",
              position: "absolute",
              left: 662,
              top: 120,
              width: 640,
              height: 400,
              borderRadius: 18,
              overflow: "hidden",
              border: "1px solid rgba(238, 241, 250, 0.18)",
              boxShadow: "0 30px 80px rgba(0, 0, 0, 0.55)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders plain <img> only */}
            <img src={shot} width={640} height={400} style={{ objectFit: "cover" }} alt="" />
          </div>
        ) : null}
      </div>
    ),
    { ...size, fonts },
  );
}
