import Link from "next/link";
import { Logo } from "./Logo";
import { Izi } from "./Izi";
import { CopyEmail } from "./CopyEmail";
import { ArrowRight, ArrowUp, ArrowUpRight } from "./Icons";
import { site } from "@/data/site";

const EXPLORE = [
  { label: "Services", href: "/#services" },
  { label: "Work", href: "/#work" },
  { label: "Team", href: "/#team" },
  { label: "Process", href: "/#process" },
  { label: "Contact", href: "/#contact" },
];

/**
 * The page's dark finale: a navy block that closes the site like the dark scenes above it. A big
 * sign-off with the email as a huge link, ways to send a brief or copy the address, and Izi in his cape
 * standing on the rule; then the links in one compact row, and the IZIPCORE wordmark glowing faintly at the bottom.
 */
export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-hero">
          <div className="footer-say">
            <h2 className="footer-big">
              Ready when <span className="footer-big-line">you are.</span>
            </h2>
            <a className="footer-mail" href={`mailto:${site.email}`}>
              {site.email}
              <ArrowUpRight size={28} />
            </a>
            <div className="footer-actions">
              <Link href="/#contact" className="btn footer-cta">
                Send a brief <ArrowRight size={18} />
              </Link>
              <CopyEmail email={site.email} className="btn footer-copy" />
            </div>
          </div>
          <div className="footer-side" aria-hidden="true">
            <Izi pose="superhero" className="footer-izi" />
          </div>
        </div>

        <div className="footer-links">
          <Logo size={30} />
          <nav aria-label="Footer">
            <ul className="footer-nav">
              {EXPLORE.map((l) => (
                <li key={l.label}><Link href={l.href}>{l.label}</Link></li>
              ))}
            </ul>
          </nav>
          <ul className="footer-social" aria-label="IzipCore elsewhere">
            {site.links.map((l) => (
              <li key={l.label}>
                <a href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.label} <ArrowUpRight size={14} />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} {site.name}. <span className="footer-tagline">Intelligence at the core</span></p>
          <a href="#top" className="to-top">
            Back to top <span className="to-top-ring"><ArrowUp size={16} /></span>
          </a>
        </div>
      </div>
      <p className="footer-word" data-pointer data-text="IZIPCORE" aria-hidden="true">IZIPCORE</p>
    </footer>
  );
}
