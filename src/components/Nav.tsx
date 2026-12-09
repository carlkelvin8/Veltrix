"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
import { ArrowRight, Close, Menu } from "./Icons";

const links = [
  { href: "/#services", label: "Services" },
  { href: "/#work", label: "Work" },
  { href: "/#team", label: "Team" },
  { href: "/#process", label: "Process" },
];

export function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const desktop = window.matchMedia("(min-width: 861px)");
    const onResize = () => desktop.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    document.documentElement.classList.add("menu-open");
    return () => {
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
      document.documentElement.classList.remove("menu-open");
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className={`nav${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}>
      <div className="container nav-inner">
        <Link href="/" aria-label="Veltrix AI Solutions, home" className="nav-logo" onClick={close}>
          <Logo />
        </Link>

        <nav aria-label="Main" className="nav-desktop">
          <ul className="nav-links">
            {links.map((l) => (
              <li key={l.href}><Link href={l.href} className="nav-link">{l.label}</Link></li>
            ))}
          </ul>
        </nav>

        <Link href="/#contact" className="btn btn-sm nav-cta">
          Start a project <ArrowRight size={16} />
        </Link>

        <button
          ref={toggleRef}
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <Close size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <nav id="mobile-menu" aria-label="Mobile" className="nav-mobile" hidden={!open}>
        <ul>
          {links.map((l, i) => (
            <li key={l.href} style={{ ["--i" as string]: i }}>
              <Link href={l.href} onClick={close}>
                <span className="nav-mobile-index">{String(i + 1).padStart(2, "0")}</span>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/#contact" className="btn btn-block" onClick={close}>
          Start a project <ArrowRight size={18} />
        </Link>
      </nav>
    </header>
  );
}
