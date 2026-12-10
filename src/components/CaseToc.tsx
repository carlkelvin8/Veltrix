"use client";

import { useEffect, useState } from "react";

type Item = { id: string; label: string };

/**
 * Sticky "On this page" list for case studies. Highlights the section being read
 * (the last one whose top has passed 35% of the screen) and fills a thin progress line.
 */
export function CaseToc({ items }: { items: Item[] }) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const sections = items
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!sections.length) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.35;
      let current = sections[0].id;
      for (const s of sections) if (s.getBoundingClientRect().top <= line) current = s.id;
      setActive(current);
      const first = sections[0].getBoundingClientRect().top;
      const last = sections[sections.length - 1].getBoundingClientRect().bottom;
      setProgress(Math.min(1, Math.max(0, (line - first) / (last - first))));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [items]);

  return (
    <nav className="case-toc" aria-label="On this page" style={{ ["--toc" as string]: progress.toFixed(3) }}>
      <p className="case-toc-title">On this page</p>
      <ol>
        {items.map((item, n) => (
          <li key={item.id}>
            <a href={`#${item.id}`} className={active === item.id ? "is-active" : undefined} aria-current={active === item.id ? "true" : undefined}>
              <span aria-hidden="true">{String(n + 1).padStart(2, "0")}</span>
              {item.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
