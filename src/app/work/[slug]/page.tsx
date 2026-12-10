import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { ProjectArt } from "@/components/ProjectArt";
import { ArrowLeft, ArrowRight } from "@/components/Icons";
import { getProject, projects } from "@/data/projects";
import { site } from "@/data/site";
import { shareImage } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  const path = `/work/${project.slug}`;
  const title = `${project.title} case study`;
  return {
    title,
    description: project.summary,
    alternates: { canonical: path },
    // Sample entries stay out of search results until they're replaced with real work.
    robots: project.placeholder ? { index: false, follow: true } : undefined,
    // openGraph and twitter replace the layout's values as a whole, so the image is repeated here.
    openGraph: {
      type: "article",
      siteName: site.name,
      url: path,
      title: `${title} | ${site.name}`,
      description: project.summary,
      images: [shareImage],
    },
    twitter: { card: "summary_large_image", title: `${title} | ${site.name}`, description: project.summary, images: [shareImage] },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const i = projects.findIndex((p) => p.slug === slug);
  const next = projects[(i + 1) % projects.length];

  const chapters = [
    { label: "Challenge", text: project.challenge },
    { label: "Approach", text: project.approach },
    { label: "Outcome", text: project.outcome },
  ];

  return (
    <>
      <Nav />
      <main id="main" className="case">
        <div className="container">
          <header className="case-head">
            <Link href="/#work" className="back"><ArrowLeft size={16} /> All work</Link>
            <div className="project-meta" data-reveal>
              <span className="tag tag-gold">{project.category}</span>
              {project.placeholder && <span className="tag">Sample</span>}
            </div>
            <h1 data-reveal style={{ ["--d" as string]: "80ms" }}>{project.title}</h1>
            <p className="lead" data-reveal style={{ ["--d" as string]: "160ms" }}>{project.summary}</p>
          </header>

          <div className="case-art" data-reveal style={{ ["--d" as string]: "200ms" }}>
            <ProjectArt variant={project.art} id={`case-${project.slug}`} className="project-art" />
          </div>

          <dl className="facts">
            <div className="fact"><dt>Year</dt><dd>{project.year}</dd></div>
            <div className="fact"><dt>Role</dt><dd>{project.role}</dd></div>
            <div className="fact">
              <dt>Stack</dt>
              <dd>
                <ul className="pill-list">
                  {project.stack.map((t) => <li key={t}>{t}</li>)}
                </ul>
              </dd>
            </div>
          </dl>

          {project.placeholder && (
            <p className="notice">
              This is a sample project. Replace it with your own in <code>src/data/projects.ts</code>.
            </p>
          )}

          <div className="chapters">
            {chapters.map((c, n) => (
              <section key={c.label} className="chapter" aria-labelledby={`ch-${n}`} data-reveal>
                <div className="chapter-label">
                  <span className="index">{String(n + 1).padStart(2, "0")}</span>
                  <h2 id={`ch-${n}`}>{c.label}</h2>
                </div>
                <p className="chapter-text">{c.text}</p>
              </section>
            ))}
          </div>

          <Link href={`/work/${next.slug}`} className="next-project spot" data-reveal data-cursor="Next" data-cursor-icon="arrow">
            <div className="next-copy">
              <span className="eyebrow">Next project</span>
              <span className="next-title">{next.title}</span>
              <span className="muted">{next.summary}</span>
            </div>
            <div className="next-art">
              <ProjectArt variant={next.art} id={`next-${next.slug}`} className="project-art" />
            </div>
            <span className="arrow-circle" aria-hidden="true"><ArrowRight size={20} /></span>
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
