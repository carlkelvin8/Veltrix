import Image from "next/image";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { ProjectVisual } from "@/components/ProjectVisual";
import { CopyEmail } from "@/components/CopyEmail";
import { ProcessTimeline } from "@/components/ProcessTimeline";
import { ContactForm } from "@/components/ContactForm";
import { contactConfigured } from "@/lib/contact-config";
import { OrbitBadge, StarBadge } from "@/components/Badge";
import { Izi } from "@/components/Izi";
import { BlueprintIzi, BlueprintLeaders } from "@/components/BlueprintLeaders";
import { ArrowRight, ArrowUpRight, Mail, ServiceGlyph } from "@/components/Icons";
import { site, services, principles, team, teamPoints, teamPhoto, process, stack, projectTypes, budgets, contactSteps } from "@/data/site";
import { projects } from "@/data/projects";
import { jsonLd, siteDescription, siteUrl } from "@/lib/seo";

// Structured data so search engines can read who IzipCore is and what it offers.
// Placeholder email and bare social homepages are left out until real ones are filled in.
const orgSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "@id": `${siteUrl}/#org`,
      name: site.name,
      alternateName: site.shortName,
      url: `${siteUrl}/`,
      logo: `${siteUrl}/apple-icon.png`,
      image: `${siteUrl}/og/izipcore.png`,
      description: siteDescription,
      ...(site.email.endsWith("your-domain.com") ? {} : { email: site.email }),
      sameAs: site.links.map((l) => l.href).filter((href) => new URL(href).pathname.length > 1),
      founder: team.map((m) => ({ "@type": "Person", name: m.name, jobTitle: m.role })),
      makesOffer: services.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.title, description: s.text },
      })),
    },
    { "@type": "WebSite", "@id": `${siteUrl}/#website`, url: `${siteUrl}/`, name: site.name, publisher: { "@id": `${siteUrl}/#org` } },
  ],
};

const pad = (n: number) => String(n).padStart(2, "0");

// The hero's callouts, one per headline line; the details are each service's own points.
const BLUEPRINT_NOTES = [
  { title: "Web apps and dashboards", text: "Accounts, billing, live metrics, exports" },
  { title: "AI features", text: "Assistants on your data, automation, search" },
  { title: "Mobile app backends", text: "REST APIs, auth and push" },
];
const BLUEPRINT_STACK = ["Next.js", "Laravel", "Flutter", "Supabase"].filter((t) => stack.includes(t));

const HERO_WORD = "Engineered";

function HeroLines() {
  return (
    <>
      <span className="ht ht-1">Software and AI,</span>{" "}
      <span className="ht ht-2">
        {/* Letters are split for the hover wave; screen readers get the whole word. */}
        <span className="sr-only">{HERO_WORD}</span>
        <span aria-hidden="true">
          {HERO_WORD.split("").map((ch, i) => (
            <span key={i} className="hl">{ch}</span>
          ))}
        </span>
      </span>{" "}
      <span className="ht ht-3">with care.</span>
    </>
  );
}

export default function Home() {
  return (
    <>
      <Nav onBlue />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(orgSchema)} />
      <main id="main">
        {/* Scene 1, hero: the promise drawn as a technical drawing on blueprint blue. The callouts
            name what we build; the title block says who it is for. */}
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-stage">
            <div className="bp-sheet container" data-pointer>
              <div className="bp-drawing">
                <div className="bp-type">
                  <h1 id="hero-title" className="hero-title" data-cursor-plain>
                    <HeroLines />
                  </h1>
                  <p className="bp-dim" aria-hidden="true"><span>One team, start to finish</span></p>
                </div>
                <ul className="bp-notes" aria-label="What we build">
                  {BLUEPRINT_NOTES.map((n) => (
                    <li key={n.title} className="bp-note"><b>{n.title}</b> {n.text}</li>
                  ))}
                </ul>
                <BlueprintLeaders />
              </div>

              <div className="bp-foot">
                <div className="bp-intro">
                  <p className="hero-lead">{site.hero.text}</p>
                  <div className="hero-actions">
                    <Link href="/#work" className="btn bp-btn">See the work</Link>
                    <Link href="/#contact" className="bp-link">Start a project</Link>
                  </div>
                </div>
                <div className="bp-corner">
                  <BlueprintIzi />
                  <dl className="bp-block">
                    <div><dt>{site.name}</dt><dd>Studio</dd></div>
                    <div><dt>For</dt><dd>Startup founders</dd></div>
                    <div><dt>Built with</dt><dd>{BLUEPRINT_STACK.join(", ")}</dd></div>
                    <div><dt>Drawn by</dt><dd>Izi, our assistant</dd></div>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Scene 2, statement. Pinned: one line per screen, with stickers. */}
        <section className="scene statement" data-scrub aria-labelledby="statement-title">
          <div className="stage st-stage">
            <div className="st-bg" aria-hidden="true">
              <span className="orb orb-1" />
              <span className="orb orb-2" />
              <span className="orb orb-3" />
              <span className="st-dots" />
            </div>
            <h2 id="statement-title" className="st-line st-a">
              <span className="st-thin">Less noise,</span> <span>more product.</span>
            </h2>
            <p className="st-line st-b">
              <span className="st-b1"><span>Built to ship.</span></span>{" "}
              <span className="st-b2"><span>Built to last.</span></span>
            </p>
            <StarBadge lines={["No", "fluff"]} className="sticker-1" />
            <OrbitBadge lines={["No", "bloat"]} className="sticker-2" />
            <StarBadge lines={["No", "jargon"]} className="sticker-3" />
            {/* The wrapper takes the scroll-driven flight; inside, Izi hovers and his cape flutters */}
            <span className="st-izi" aria-hidden="true">
              <span className="st-izi-trail" />
              <span className="st-izi-body">
                <Izi pose="superhero" className="st-izi-pic" />
                <Izi pose="superhero" className="st-izi-cape" />
              </span>
            </span>
          </div>
        </section>

        {/* Services: flat gold block */}
        <section id="services" className="flat flat-ivory services" aria-labelledby="services-title">
          <div className="container">
            <div className="svc-head">
              <div>
                <p className="kicker" data-reveal>What we do</p>
                <h2 id="services-title" className="mega" data-reveal>
                  Built for founders <span className="mega-line">who ship.</span>
                </h2>
              </div>
              <div className="svc-aside" data-reveal>
                <Izi pose="developer" className="svc-izi" />
                <p className="flat-lead">
                  From the first prototype to a product your customers rely on, we cover the full stack.
                </p>
                <p className="svc-count" aria-hidden="true">
                  <span>{pad(services.length)}</span> services, one team
                </p>
              </div>
            </div>
            <ol className="svc-list">
              {services.map((s, i) => (
                <li key={s.title} className="svc-row" data-reveal style={{ ["--d" as string]: `${i * 80}ms` }}>
                  <span className="svc-num" aria-hidden="true">{pad(i + 1)}</span>
                  <h3 className="svc-title">{s.title}</h3>
                  <div className="svc-body">
                    <p>{s.text}</p>
                    <ul className="svc-points" aria-label={`${s.title} includes`}>
                      {s.points.map((pt) => <li key={pt}>{pt}</li>)}
                    </ul>
                  </div>
                  <span className="svc-icon" aria-hidden="true"><ServiceGlyph name={s.icon} size={40} strokeWidth={1.3} /></span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Work: pinned horizontal gallery on large screens, a simple list elsewhere */}
        <section id="work" className="scene work" data-scrub aria-labelledby="work-title">
          <div className="stage work-stage">
            <div className="hscroll-track">
              <div className="work-intro">
                <p className="kicker">Portfolio</p>
                <h2 id="work-title" className="mega">Selected <span className="gold">work.</span></h2>
                <p className="muted">A look at the kinds of products we design and build, end to end.</p>
                <p className="work-count" aria-hidden="true">
                  <span>{pad(projects.length)}</span> projects
                </p>
                <p className="work-hint" aria-hidden="true">Keep scrolling <ArrowRight size={16} /></p>
              </div>
              {projects.map((p, i) => (
                <Link key={p.slug} href={`/work/${p.slug}`} className="work-card spot" data-cursor="View" data-cursor-icon="arrow">
                  <div className="work-art">
                    <ProjectVisual project={p} id={`home-${p.slug}`} sizes="(max-width: 1080px) 92vw, 560px" />
                    <span className="work-num" aria-hidden="true">{pad(i + 1)}</span>
                  </div>
                  <div className="work-info">
                    <div className="project-meta">
                      <span className="tag tag-gold">{p.category}</span>
                      {p.placeholder && <span className="tag">Sample</span>}
                    </div>
                    <div className="work-row">
                      <div>
                        <h3>{p.title}</h3>
                        <p className="muted">{p.summary}</p>
                      </div>
                      <span className="arrow-circle" aria-hidden="true"><ArrowUpRight size={20} /></span>
                    </div>
                    <dl className="work-facts">
                      <div><dt>Year</dt><dd>{p.year}</dd></div>
                      <div><dt>Stack</dt><dd>{p.stack.slice(0, 3).join(" · ")}</dd></div>
                    </dl>
                    <span className="sr-only">View case study</span>
                  </div>
                </Link>
              ))}
              <Link href="/#contact" className="work-outro spot" data-cursor="Talk" data-cursor-icon="arrow">
                <span className="work-outro-kicker">Next up</span>
                <span className="work-outro-title">Your product <span className="mega-line">could be next.</span></span>
                <span className="btn btn-dark">Start a project <ArrowRight size={18} /></span>
              </Link>
            </div>

            {/* Scroll position through the gallery (pinned mode only) */}
            <div className="work-progress" aria-hidden="true">
              <span>Scroll</span>
              <i><b /></i>
              <span>{pad(projects.length)} projects</span>
            </div>
          </div>
        </section>

        {/* Principles: giant marquee band */}
        <section className="principles" aria-labelledby="principles-title">
          <h2 id="principles-title" className="sr-only">Three things every product gets</h2>
          <div className="band" aria-hidden="true">
            {[0, 1].map((k) => (
              <ul key={k} className="band-track">
                {principles.map((p) => (
                  <li key={p.title}>{p.title}<span className="band-star">✦</span></li>
                ))}
                {stack.map((t) => (
                  <li key={t} className="band-outline">{t}<span className="band-star">✦</span></li>
                ))}
              </ul>
            ))}
          </div>
          <div className="container">
            <ul className="principle-list">
              {principles.map((p, i) => (
                <li key={p.title} className="principle" data-reveal style={{ ["--d" as string]: `${i * 100}ms` }}>
                  <span className="principle-num">{pad(i + 1)}</span>
                  <h3>{p.title}</h3>
                  <p className="muted">{p.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Team: flat ivory block (the white photo backgrounds blend into it) */}
        <section id="team" className="flat flat-ivory team" aria-labelledby="team-title">
          <div className="container">
            {/* With a group photo: intro on the left, photo on the right */}
            <div className={teamPhoto.photo ? "team-head team-head-split" : "team-head"}>
              <div className="team-intro">
                <p className="kicker" data-reveal>The team</p>
                <h2 id="team-title" className="mega" data-reveal>
                  The people <span className="mega-line">behind IzipCore.</span>
                </h2>
                <div className="team-aside" data-reveal>
                  <p className="flat-lead">
                    You work directly with the people who design and build your product, from the first call to launch day.
                  </p>
                  <ul className="team-points">
                    {teamPoints.map((t) => <li key={t}>{t}</li>)}
                  </ul>
                </div>
              </div>
              {teamPhoto.photo && (
                <figure className="team-group" data-reveal>
                  <Image
                    src={teamPhoto.photo}
                    alt={`The IzipCore team together: ${team.map((m) => m.name).join(", ")}`}
                    width={teamPhoto.width}
                    height={teamPhoto.height}
                    quality={90}
                    sizes="(max-width: 1080px) 92vw, 760px"
                  />
                </figure>
              )}
            </div>
            <ul className={teamPhoto.photo ? "team-grid team-grid-compact" : "team-grid"}>
              {team.map((m, i) => (
                <li key={m.photo} className="member" data-reveal style={{ ["--d" as string]: `${i * 120}ms` }}>
                  <div className="member-photo">
                    <Image
                      src={m.photo}
                      alt={`Portrait of ${m.name}, ${m.role}`}
                      width={m.width}
                      height={m.height}
                      sizes={
                        teamPhoto.photo
                          ? "(max-width: 680px) 46vw, (max-width: 1280px) 24vw, 320px"
                          : "(max-width: 680px) 90vw, (max-width: 1280px) 33vw, 420px"
                      }
                    />
                    <div className="member-plate">
                      <h3>{m.name}</h3>
                      <p className="member-role">{m.role}</p>
                    </div>
                  </div>
                  {m.bio && <p className="member-bio">{m.bio}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Process: big numbered rows */}
        <section id="process" className="process" aria-labelledby="process-title">
          <div className="container process-grid">
            <div className="process-intro">
              <p className="kicker" data-reveal>How we work</p>
              <h2 id="process-title" className="mega" data-reveal>
                Idea to <span className="mega-line gold">launch.</span>
              </h2>
              <p className="muted process-lead" data-reveal>
                Four clear steps, short feedback loops and working software you can try every week. No black boxes.
              </p>
              <div className="process-cta" data-reveal>
                <a href="#contact" className="btn">
                  Start with a call <ArrowRight size={18} />
                </a>
              </div>
            </div>
            <ProcessTimeline steps={process} />
          </div>
        </section>

        {/* Contact: flat gold finale */}
        <section id="contact" className="flat flat-gold contact" aria-labelledby="contact-title">
          <div className="container contact-inner">
            <div className="contact-copy">
              <p className="kicker" data-reveal>Contact</p>
              <h2 id="contact-title" className="mega mega-xl" data-reveal>
                Got an idea? <span className="mega-line">Let&apos;s build it.</span>
              </h2>
              <p className="flat-lead" data-reveal>Tell us what you want to build and we will reply with next steps.</p>
              <div className="contact-next" data-reveal>
                <p className="contact-next-title">What happens next</p>
                <ol>
                  {contactSteps.map((s, i) => (
                    <li key={s}><span aria-hidden="true">{pad(i + 1)}</span>{s}</li>
                  ))}
                </ol>
              </div>
              <div className="contact-direct" data-reveal>
                <p>Prefer email?</p>
                <div className="contact-actions">
                  <a className="contact-mail" href={`mailto:${site.email}`}>
                    <Mail size={18} /> {site.email}
                  </a>
                  <CopyEmail email={site.email} className="btn btn-sm btn-outline-dark" />
                </div>
              </div>
            </div>
            <div className="contact-card" data-reveal>
              <Izi pose="cheerful" className="contact-izi" />
              <ContactForm email={site.email} projectTypes={projectTypes} budgets={budgets} direct={contactConfigured()} />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
