import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { ProjectVisual } from "@/components/ProjectVisual";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "@/components/Icons";
import { CaseToc } from "@/components/CaseToc";
import { getProject, projects } from "@/data/projects";
import { site } from "@/data/site";
import { siteUrl } from "@/lib/seo";
import { caseStudySchema, jsonLd } from "@/lib/json-ld";
import { splitLead } from "@/lib/lead-sentence";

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
    // No images here: opengraph-image.tsx and twitter-image.tsx beside this page draw each project's
    // share card, and an images entry here would override them.
    openGraph: {
      type: "article",
      siteName: site.name,
      url: path,
      title: `${title} | ${site.name}`,
      description: project.summary,
    },
    twitter: { card: "summary_large_image", title: `${title} | ${site.name}`, description: project.summary },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const i = projects.findIndex((p) => p.slug === slug);
  const next = projects[(i + 1) % projects.length];
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const pad = (n: number) => String(n).padStart(2, "0");
  const challenge = splitLead(project.challenge);

  const meta = [
    project.client && { label: "Client", value: project.client },
    { label: "Year", value: project.year },
    project.duration && { label: "Timeline", value: project.duration },
    { label: "Role", value: project.role },
  ].filter((m): m is { label: string; value: string } => Boolean(m));

  // Only sections with content are rendered, and the page list follows them.
  const toc = [
    { id: "overview", label: "Overview" },
    { id: "challenge", label: "Challenge" },
    { id: "approach", label: "Approach" },
    ...(project.features?.length ? [{ id: "features", label: "Key features" }] : []),
    { id: "results", label: "Results" },
  ];

  return (
    <>
      <Nav />
      {/* Sample entries are hidden from search, so they get no structured data either. */}
      {!project.placeholder && (
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(caseStudySchema(project, siteUrl, site.name))} />
      )}
      <main id="main" className="case">
        <header className="container case-hero">
          <div className="case-topline">
            <Link href="/#work" className="back"><ArrowLeft size={16} /> All work</Link>
            <span className="case-count" aria-label={`Case study ${i + 1} of ${projects.length}`}>
              <b>{pad(i + 1)}</b> / {pad(projects.length)}
            </span>
          </div>
          <div className="project-meta" data-reveal>
            <span className="tag tag-gold">{project.category}</span>
            {project.placeholder && <span className="tag">Sample</span>}
            {project.url && (
              <a href={project.url} className="tag tag-link" target="_blank" rel="noopener noreferrer">
                {project.url.includes("play.google.com") ? "View on Google Play" : "Visit live site"} <ArrowUpRight size={14} /><span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </div>
          <h1 data-reveal style={{ ["--d" as string]: "80ms" }}>{project.title}</h1>
          <div className="case-intro">
            <p className="lead" data-reveal style={{ ["--d" as string]: "160ms" }}>{project.summary}</p>
            <dl className="case-meta" data-reveal style={{ ["--d" as string]: "220ms" }}>
              {meta.map((m) => (
                <div key={m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>
              ))}
            </dl>
          </div>
        </header>

        <div className="container">
          <div className="case-art" data-reveal style={{ ["--d" as string]: "260ms" }}>
            <div className="case-art-inner">
              <ProjectVisual project={project} id={`case-${project.slug}`} sizes="(max-width: 1280px) 94vw, 1200px" eager />
            </div>
          </div>
          {project.placeholder && (
            <p className="notice">
              This is a sample project. Replace it with your own in <code>src/data/projects.ts</code>. Sample
              pages are hidden from search engines until then.
            </p>
          )}
        </div>

        <div className="container case-body">
          <aside className="case-aside">
            <CaseToc items={toc} />
          </aside>

          <div className="case-content">
            <section id="overview" className="case-section" aria-labelledby="overview-title">
              <h2 id="overview-title" className="case-label"><span>01</span> Overview</h2>
              <div className="case-overview">
                {project.services?.length ? (
                  <div>
                    <p className="case-small">What we did</p>
                    <ul className="case-services">
                      {project.services.map((s) => <li key={s}>{s}</li>)}
                    </ul>
                  </div>
                ) : null}
                <div>
                  <p className="case-small">Built with</p>
                  <ul className="pill-list">
                    {project.stack.map((t) => <li key={t}>{t}</li>)}
                  </ul>
                </div>
              </div>
            </section>

            <section id="challenge" className="case-section" aria-labelledby="challenge-title" data-reveal>
              <h2 id="challenge-title" className="case-label"><span>02</span> Challenge</h2>
              {/* The first sentence leads, large; the rest follows as body text, so a long
                  challenge reads as a statement rather than a wall of display type. */}
              <div className="case-statement">
                <p className="case-statement-lead">{challenge.lead}</p>
                {challenge.rest && <p className="case-statement-rest">{challenge.rest}</p>}
              </div>
            </section>

            <section id="approach" className="case-section" aria-labelledby="approach-title" data-reveal>
              <h2 id="approach-title" className="case-label"><span>03</span> Approach</h2>
              <p className="case-text">{project.approach}</p>
            </section>

            {project.features?.length ? (
              <section id="features" className="case-section" aria-labelledby="features-title">
                <h2 id="features-title" className="case-label"><span>04</span> Key features</h2>
                <ol className="case-features">
                  {project.features.map((f, n) => (
                    <li key={f.title} className="case-feature spot" data-reveal style={{ ["--d" as string]: `${n * 90}ms` }}>
                      <span className="case-feature-num" aria-hidden="true">{pad(n + 1)}</span>
                      <h3>{f.title}</h3>
                      <p>{f.text}</p>
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}

            <section id="results" className="case-section" aria-labelledby="results-title">
              <h2 id="results-title" className="case-label"><span>{pad(toc.length)}</span> Results</h2>
              {project.results?.length ? (
                <dl className="case-results" data-reveal>
                  {project.results.map((r, n) => (
                    <div key={n}><dt>{r.label}</dt><dd>{r.value}</dd></div>
                  ))}
                </dl>
              ) : null}
              <p className="case-text" data-reveal>{project.outcome}</p>
              {project.quote && (
                <figure className="case-quote" data-reveal>
                  <blockquote><p>{project.quote.text}</p></blockquote>
                  <figcaption><b>{project.quote.author}</b> {project.quote.role}</figcaption>
                </figure>
              )}
            </section>
          </div>
        </div>

        <div className="container case-end">
          <Link href={`/work/${next.slug}`} className="next-project spot" data-reveal data-cursor="Next" data-cursor-icon="arrow">
            <div className="next-copy">
              <span className="eyebrow">Next project</span>
              <span className="next-title">{next.title}</span>
              <span className="muted">{next.summary}</span>
              <span className="next-go">View case study <ArrowRight size={18} /></span>
            </div>
            <div className="next-art">
              <ProjectVisual project={next} id={`next-${next.slug}`} sizes="(max-width: 860px) 92vw, 480px" />
            </div>
          </Link>
          <nav className="case-pager" aria-label="More case studies">
            <Link href={`/work/${prev.slug}`} className="case-pager-link">
              <ArrowLeft size={16} /> <span><small>Previous</small>{prev.title}</span>
            </Link>
            <Link href="/#contact" className="btn">
              Start a project <ArrowRight size={18} />
            </Link>
          </nav>
        </div>
      </main>
      <Footer />
    </>
  );
}
