import Link from "next/link";
import { Logo } from "./Logo";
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
 * The site's colophon, in the same editorial language as the contact brief: a heavy navy rule,
 * a short statement, then a ruled index in three numbered columns whose links are full-width rows,
 * and the IZIPCORE wordmark set across the bottom.
 */
export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-head">
          <div className="footer-brand">
            <Logo size={30} />
            <p className="footer-tagline">Intelligence at the core</p>
          </div>
          <p className="footer-lede">Web apps, dashboards and AI features for startup founders.</p>
        </div>

        <div className="footer-index">
          <nav aria-labelledby="footer-explore" className="footer-col">
            <h2 id="footer-explore" className="footer-title"><span aria-hidden="true">01</span> Explore</h2>
            <ul className="footer-rows">
              {EXPLORE.map((l) => (
                <li key={l.label}>
                  <Link className="footer-row" href={l.href}>
                    {l.label} <ArrowRight size={16} />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="footer-col">
            <h2 className="footer-title"><span aria-hidden="true">02</span> Connect</h2>
            <ul className="footer-rows">
              {site.links.map((l) => (
                <li key={l.label}>
                  <a className="footer-row" href={l.href} target="_blank" rel="noopener noreferrer">
                    {l.label} <ArrowUpRight size={16} />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
              <li>
                <a className="footer-row footer-row-mail" href={`mailto:${site.email}`}>
                  {site.email} <ArrowUpRight size={16} />
                </a>
              </li>
            </ul>
          </div>
          <div className="footer-col footer-start">
            <h2 className="footer-title"><span aria-hidden="true">03</span> Start a project</h2>
            <p>Tell us what you want to build and we will reply with next steps.</p>
            <Link href="/#contact" className="btn footer-cta">
              Send a brief <ArrowRight size={18} />
            </Link>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-legal">© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <a href="#top" className="to-top">
            Back to top <ArrowUp size={16} />
          </a>
        </div>
      </div>
      <p className="footer-word" data-pointer data-text="IZIPCORE" aria-hidden="true">IZIPCORE</p>
    </footer>
  );
}
