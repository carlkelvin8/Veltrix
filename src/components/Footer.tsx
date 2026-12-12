import Link from "next/link";
import { Logo } from "./Logo";
import { ArrowUp, ArrowUpRight } from "./Icons";
import { site } from "@/data/site";

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Logo size={30} />
            <p className="footer-tagline">Intelligence at the core</p>
            <p className="muted">Web apps, dashboards and AI features for startup founders.</p>
            <a className="footer-email" href={`mailto:${site.email}`}>{site.email}</a>
          </div>
          <nav aria-label="Footer" className="footer-col">
            <p className="footer-title">Explore</p>
            <ul>
              <li><Link href="/#services">Services</Link></li>
              <li><Link href="/#work">Work</Link></li>
              <li><Link href="/#team">Team</Link></li>
              <li><Link href="/#process">Process</Link></li>
              <li><Link href="/#contact">Contact</Link></li>
            </ul>
          </nav>
          <div className="footer-col">
            <p className="footer-title">Connect</p>
            <ul>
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
        </div>
        <div className="footer-bottom">
          <p className="muted small">© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <a href="#top" className="to-top">
            Back to top <ArrowUp size={16} />
          </a>
        </div>
      </div>
      <p className="footer-word" data-pointer data-text="IZIPCORE" aria-hidden="true">IZIPCORE</p>
    </footer>
  );
}
