"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
import { ArrowRight } from "./Icons";
import { inertOutside } from "@/lib/focus";

const links = [
  { id: "services", href: "/#services", label: "Services" },
  { id: "work", href: "/#work", label: "Work" },
  { id: "team", href: "/#team", label: "Team" },
  { id: "process", href: "/#process", label: "Process" },
];

/**
 * Site navigation.
 * - Over the top of the page it is transparent; once scrolled it becomes a floating capsule.
 * - It slides away while scrolling down and returns on scroll up (or when focused).
 * - On the homepage the link for the section in view is highlighted, and a pill slides
 *   to whichever link is hovered or active.
 * - `onBlue`: the page opens on a blue hero, so while the bar sits over it (not scrolled, menu
 *   closed) it is drawn in white.
 */
export function Nav({ onBlue = false }: { onBlue?: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  // After a nav link is clicked the page scrolls down on its own; keep the bar visible meanwhile.
  const holdUntil = useRef(0);

  // Scroll state: capsule, hide on scroll down, active section.
  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled(y > 12);
      if (y < 120 || Date.now() < holdUntil.current) setHidden(false);
      else if (y > last + 8) setHidden(true);
      else if (y < last - 8) setHidden(false);
      last = y;

      if (pathname !== "/") {
        setActive(null);
        return;
      }
      const line = window.innerHeight * 0.4;
      let current: string | null = null;
      for (const l of links) {
        const r = document.getElementById(l.id)?.getBoundingClientRect();
        if (r && r.top <= line && r.bottom > line) current = l.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  // Move the pill under the hovered link, else the active one.
  const target = hover ?? active;
  const measure = useCallback(() => {
    const list = listRef.current;
    const el = target ? list?.querySelector<HTMLElement>(`[data-id="${target}"]`) : null;
    setPill(el ? { x: el.offsetLeft, w: el.offsetWidth } : null);
  }, [target]);
  useLayoutEffect(measure, [measure, scrolled]);
  useEffect(() => {
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  // Mobile menu: Escape closes and returns focus; widening to desktop closes it. While it is open
  // the page behind it is inert, so Tab stays on the menu instead of moving to hidden links.
  useEffect(() => {
    if (!open) return;
    const restore = headerRef.current ? inertOutside(headerRef.current, document.body) : () => {};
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
      restore();
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
      document.documentElement.classList.remove("menu-open");
    };
  }, [open]);

  const close = () => setOpen(false);
  const hold = () => {
    holdUntil.current = Date.now() + 1500;
    setHidden(false);
  };
  const cls = ["nav", scrolled && "is-scrolled", open && "is-open", hidden && !open && "is-hidden", onBlue && !scrolled && !open && "is-on-blue"]
    .filter(Boolean)
    .join(" ");

  return (
    // Keyboard users tabbing into a hidden bar bring it back.
    <header ref={headerRef} className={cls} onFocusCapture={() => setHidden(false)}>
      <div className="container nav-inner">
        <Link href="/" aria-label="IzipCore, home" className="nav-logo" onClick={close}>
          <Logo />
        </Link>

        <nav aria-label="Main" className="nav-desktop">
          {/* Positioned against .nav-desktop, so link offsets line up with it. */}
          <span
            className="nav-pill"
            aria-hidden="true"
            style={pill ? { opacity: 1, transform: `translateX(${pill.x}px)`, width: pill.w } : { opacity: 0 }}
          />
          <ul className="nav-links" ref={listRef} onMouseLeave={() => setHover(null)}>
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  data-id={l.id}
                  className={`nav-link${active === l.id ? " is-active" : ""}`}
                  aria-current={active === l.id ? "true" : undefined}
                  onClick={hold}
                  onMouseEnter={() => setHover(l.id)}
                  onFocus={() => setHover(l.id)}
                  onBlur={() => setHover(null)}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <Link href="/#contact" className="btn btn-sm nav-cta" onClick={hold}>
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
          <span className="burger" aria-hidden="true"><i /><i /></span>
        </button>
      </div>

      <nav id="mobile-menu" aria-label="Mobile" className="nav-mobile" hidden={!open}>
        <ul>
          {links.map((l, i) => (
            <li key={l.href} style={{ ["--i" as string]: i }}>
              <Link href={l.href} onClick={close} aria-current={active === l.id ? "true" : undefined}>
                <span className="nav-mobile-index">{String(i + 1).padStart(2, "0")}</span>
                {l.label}
                <ArrowRight size={22} className="nav-mobile-arrow" />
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
